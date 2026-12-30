"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ActorFields, NameField, useChildForm, type ChildAction, type ChildActor } from "./ChildForm";
import { control } from "./Field";
import { aboutName, type ChildState } from "./logic";

const panel = "rounded-[14px] border border-[#d8c9ad] bg-[#f6eee2] p-4 sm:p-6";

export type AddChildProps = {
  action: ChildAction;
  actor: ChildActor;
  families: { id: string; name: string | null }[];
};

/** `notice` replaces the button, because trying again cannot help. */
export function AddChildOutcome({ error, first, pending }: { error: Extract<ChildState, { ok: false }> | null; first: boolean; pending: boolean }) {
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
      <p role="alert" className="text-sm font-medium text-[#a1231b] empty:m-0">{reason && aboutName(reason) ? null : error?.message}</p>
      <button className={first ? "btn btn-primary" : "btn btn-ghost"} disabled={pending}>
        {pending ? "Adding…" : first ? "Add child and start forms" : "Add child"}
      </button>
    </>
  );
}

export function AddChild({ action, actor, families, first, due }: AddChildProps & { first: boolean; due: string | null }) {
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const added = useRef<string | null>(null);
  const { error, pending, submit, onSubmit } = useChildForm(action, (state) => {
    if (!state.ok) {
      if (aboutName(state.reason)) input.current?.focus();
      return;
    }
    added.current = state.childId;
    form.current?.reset();
    if (details.current) details.current.open = false;
  });
  // Every render, because the new child's forms may arrive after the result.
  useEffect(() => {
    const pack = added.current && document.getElementById(`pack-${added.current}`);
    if (!pack) return;
    added.current = null;
    pack.focus();
  });

  const fields = (
    <form ref={form} action={submit} onSubmit={onSubmit} className="mt-4 space-y-4">
      <ActorFields actor={actor} />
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
      <NameField id="child-name" input={input} error={error && aboutName(error.reason) ? error.message : undefined} />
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
