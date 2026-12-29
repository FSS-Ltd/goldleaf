"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { control, ErrorText } from "./Field";
import { addChildMessages, type AddChildState } from "./logic";

const panel = "rounded-[14px] border border-[#d8c9ad] bg-[#f6eee2] p-4 sm:p-6";

export type AddChildProps = {
  action: (previous: AddChildState, form: FormData) => Promise<AddChildState>;
  actor: { userId: string; authSessionId: string };
  families: { id: string; name: string | null }[];
};

/** `notice` replaces the button, because trying again cannot help. */
export function AddChildOutcome({ error, first, pending }: { error: Extract<AddChildState, { ok: false }> | null; first: boolean; pending: boolean }) {
  const reason = error?.reason;
  if (reason === "closed" || reason === "limit" || reason === "missing") {
    return (
      <div role="alert" className="rounded-lg border border-[#8a7a5c] bg-white p-4">
        <p className="text-base">{error?.message}</p>
        <Link href="/parent/messages" prefetch={false} className="btn btn-primary mt-3">Send Goldleaf a message</Link>
      </div>
    );
  }
  return (
    <>
      {/* Always present, so a screen reader hears the text arrive. */}
      <p role="alert" className="text-sm font-medium text-[#a1231b] empty:m-0">{reason === "invalid" ? null : error?.message}</p>
      <button className={first ? "btn btn-primary" : "btn btn-ghost"} disabled={pending}>
        {pending ? "Adding…" : first ? "Add child and start forms" : "Add child"}
      </button>
    </>
  );
}

export function AddChild({ action, actor, families, first, due }: AddChildProps & { first: boolean; due: string | null }) {
  const [state, submit, pending] = useActionState(async (previous: AddChildState, form: FormData): Promise<AddChildState> => {
    try {
      return await action(previous, form);
    } catch {
      return { ok: false, reason: "failed", message: addChildMessages.failed };
    }
  }, null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const added = useRef<string | null>(null);
  const error = state && !state.ok ? state : null;
  const invalid = error?.reason === "invalid";

  useEffect(() => {
    if (!state) return;
    if (!state.ok) {
      if (state.reason === "invalid") input.current?.focus();
      return;
    }
    added.current = state.childId;
    form.current?.reset();
    if (details.current) details.current.open = false;
  }, [state]);
  // Every render, because the new child's forms may arrive after the result.
  useEffect(() => {
    const pack = added.current && document.getElementById(`pack-${added.current}`);
    if (!pack) return;
    added.current = null;
    pack.focus();
  });

  const fields = (
    <form
      ref={form}
      action={submit}
      // Sent by hand, because a form action clears the fields even when it fails.
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => submit(data));
      }}
      className="mt-4 space-y-4"
    >
      <input type="hidden" name="actorUserId" value={actor.userId} />
      <input type="hidden" name="actorSessionId" value={actor.authSessionId} />
      {families.length > 1 ? (
        <label className="block text-base font-medium">
          Which family is your child in?
          <select name="familyId" required defaultValue="" className={`${control} mt-1`}>
            <option value="" disabled>Choose a family</option>
            {families.map((family, index) => <option key={family.id} value={family.id}>{family.name ?? `Family ${index + 1}`}</option>)}
          </select>
        </label>
      ) : (
        <input type="hidden" name="familyId" value={families[0]?.id ?? ""} />
      )}
      <div>
        <label htmlFor="child-name" className="mb-1 block text-base font-medium">Child’s full name</label>
        <input
          ref={input}
          id="child-name"
          name="name"
          autoComplete="off"
          maxLength={120}
          required
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "child-name-error" : undefined}
          className={control}
        />
        <div role="alert">
          <ErrorText id="child-name-error" message={invalid ? error.message : undefined} />
        </div>
      </div>
      <AddChildOutcome error={error} first={first} pending={pending} />
    </form>
  );

  return first ? (
    <section className={`mt-5 ${panel}`}>
      <h2 className="!text-xl">Add your child</h2>
      <p className="mt-2 text-sm">Next come six forms, one of them optional. Your answers save as you go.</p>
      {due && <p className="mt-1 text-balance text-sm font-medium">{due}</p>}
      {fields}
    </section>
  ) : (
    <details ref={details} className="mt-4">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold underline underline-offset-4">Add another child</summary>
      <div className={panel}>
        <p className="text-sm">Only add a child who is not listed above.</p>
        {fields}
      </div>
    </details>
  );
}
