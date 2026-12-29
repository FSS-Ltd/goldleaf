"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { control, ErrorText, secondary } from "./Field";
import { addChildMessages, type AddChildState } from "./logic";

export type AddChildProps = {
  action: (previous: AddChildState, form: FormData) => Promise<AddChildState>;
  actor: { userId: string; authSessionId: string };
  families: { id: string; name: string | null }[];
};

export function AddChild({ action, actor, families, first }: AddChildProps & { first: boolean }) {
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

  useEffect(() => {
    if (!state) return;
    if (!state.ok) return input.current?.focus();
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
      // POST, so a press before the page is ready never puts the name in the address.
      method="post"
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
          aria-invalid={error?.reason === "invalid" || undefined}
          aria-describedby={error ? "child-name-error" : undefined}
          className={control}
        />
        <div role="alert">
          <ErrorText id="child-name-error" message={error?.message} />
          {error && (
            <Link href="/parent/messages" prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              Send Goldleaf a message
            </Link>
          )}
        </div>
      </div>
      <button className={first ? "btn btn-primary" : secondary} disabled={pending}>
        {pending ? "Adding…" : "Add child and start forms"}
      </button>
    </form>
  );

  return first ? (
    <section className="mt-5 rounded-[14px] border border-[#d8c9ad] bg-[#f6eee2] p-4 sm:p-6">
      <h2 className="!text-xl">Add your child</h2>
      {fields}
    </section>
  ) : (
    <details ref={details} className="mt-4 rounded-[14px] border border-[#d8c9ad] bg-white px-4 py-1">
      <summary className="flex min-h-11 cursor-pointer items-center text-base font-semibold">Add another child</summary>
      <p className="text-sm">Only add a child who is not listed above.</p>
      <div className="pb-4">{fields}</div>
    </details>
  );
}
