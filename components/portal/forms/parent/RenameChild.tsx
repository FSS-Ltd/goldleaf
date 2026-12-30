"use client";

import { useRef } from "react";
import { ActorFields, NameField, useChildForm, type ChildAction, type ChildActor } from "./ChildForm";
import { aboutName } from "./logic";

export type RenameChildProps = { action: ChildAction; actor: ChildActor };

export function RenameChild({ action, actor, childId, name }: RenameChildProps & { childId: string; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const { error, pending, submit, onSubmit } = useChildForm(action, (state) => {
    if (!state.ok) {
      if (aboutName(state.reason)) input.current?.focus();
      return;
    }
    if (details.current) details.current.open = false;
    // The pack is labelled with the child's name, so the new one is read out.
    document.getElementById(`pack-${childId}`)?.focus();
  });
  return (
    <details ref={details} className="border-t border-[#e3d7c3] px-3">
      <summary className="flex min-h-12 cursor-pointer items-center text-sm font-semibold underline underline-offset-4">
        Change name<span className="sr-only"> for {name}</span>
      </summary>
      <form action={submit} onSubmit={onSubmit} className="space-y-4 pb-4">
        <ActorFields actor={actor} />
        <input type="hidden" name="childId" value={childId} />
        <NameField key={name} id={`child-name-${childId}`} input={input} defaultValue={name} error={error && aboutName(error.reason) ? error.message : undefined} />
        <p role="alert" className="text-sm font-medium text-[#a1231b] empty:m-0">{error && !aboutName(error.reason) ? error.message : null}</p>
        <button className="btn btn-ghost" disabled={pending}>{pending ? "Saving…" : "Save name"}</button>
      </form>
    </details>
  );
}
