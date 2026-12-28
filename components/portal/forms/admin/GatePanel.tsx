"use client";

import { useActionState } from "react";
import type { ActionActor } from "@/lib/portal/action-actor";
import { card, primary, secondary } from "./format";

export interface GateState {
  status: "idle" | "success" | "error";
  message: string;
  errors: { privacyUrl?: string; termsUrl?: string; approved?: string };
  values?: { privacyUrl: string; termsUrl: string; approved: boolean };
  revision: number;
}

const initial: GateState = { status: "idle", message: "", errors: {}, revision: 0 };
const field = "mt-1 min-h-12 w-full rounded-lg border border-[#e3d7c3] bg-white px-4 py-3 text-base aria-[invalid=true]:border-red-800";

function LinkField({ name, label, value, error }: { name: string; label: string; value: string; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        type="url"
        inputMode="url"
        required
        maxLength={500}
        defaultValue={value}
        placeholder="https://"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={field}
      />
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-red-800">{error}</p>}
    </div>
  );
}

export function GatePanel({ gate, published, actor, action }: {
  gate: { open: boolean; privacyUrl: string | null; termsUrl: string | null };
  /** This site's own notice and Terms, filled in when no other links are saved. */
  published: { privacyUrl: string; termsUrl: string };
  actor: ActionActor;
  action: (state: GateState, form: FormData) => Promise<GateState>;
}) {
  const [state, submit, pending] = useActionState(action, initial);
  const values = state.status === "error" ? state.values : undefined;
  return (
    <section aria-labelledby="gate-heading" className={`${card} bg-[#f6eee2]`}>
      <h2 id="gate-heading" className="!text-xl">{gate.open ? "Forms are open to parents" : "Forms are closed"}</h2>
      <p className="mt-2 max-w-[60ch] text-sm">
        {gate.open
          ? "Closing them means parents keep what they have signed and can still change photo and Faith Moment choices."
          : "Parents cannot save or sign any form until you open them."}
      </p>
      {gate.open && (
        <p className="mt-2 flex flex-wrap gap-x-6 text-sm">
          {gate.privacyUrl && <a className="inline-flex min-h-11 items-center underline" href={gate.privacyUrl}>Privacy notice</a>}
          {gate.termsUrl && <a className="inline-flex min-h-11 items-center underline" href={gate.termsUrl}>Terms and conditions</a>}
        </p>
      )}
      <form key={state.revision} action={submit} className="mt-4 max-w-xl space-y-4">
        <input type="hidden" name="actorUserId" value={actor.userId} />
        <input type="hidden" name="actorSessionId" value={actor.authSessionId} />
        <input type="hidden" name="intent" value={gate.open ? "close" : "open"} />
        {gate.open ? (
          <button className={secondary} disabled={pending}>{pending ? "Closing…" : "Close forms"}</button>
        ) : (
          <>
            <LinkField name="privacyUrl" label="Privacy notice link" value={values?.privacyUrl ?? gate.privacyUrl ?? published.privacyUrl} error={state.errors.privacyUrl} />
            <LinkField name="termsUrl" label="Terms and conditions link" value={values?.termsUrl ?? gate.termsUrl ?? published.termsUrl} error={state.errors.termsUrl} />
            <div>
              <label className="flex min-h-11 items-start gap-3 py-2 text-sm">
                <input
                  type="checkbox"
                  name="approved"
                  required
                  defaultChecked={values?.approved}
                  aria-describedby={state.errors.approved ? "approved-error" : undefined}
                  className="mt-0.5 size-5 shrink-0 accent-[#06451d]"
                />
                The privacy notice (which covers health and faith information) and the Terms have been approved
              </label>
              {state.errors.approved && <p id="approved-error" className="text-sm text-red-800">{state.errors.approved}</p>}
            </div>
            <button className={primary} disabled={pending}>{pending ? "Opening…" : "Open forms to parents"}</button>
          </>
        )}
      </form>
      <p role="status" className={`mt-3 text-sm ${state.status === "error" ? "text-red-800" : ""}`}>{state.message}</p>
    </section>
  );
}
