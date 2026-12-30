"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type RefObject } from "react";
import { control, ErrorText } from "./Field";
import { childMessages, type ChildState } from "./logic";

export type ChildAction = (previous: ChildState, form: FormData) => Promise<ChildState>;
export type ChildActor = { userId: string; authSessionId: string };

/** Sends a child's name. `onResult` runs once for each reply. */
export function useChildForm(action: ChildAction, onResult: (state: NonNullable<ChildState>) => void) {
  const [state, submit, pending] = useActionState(async (previous: ChildState, form: FormData): Promise<ChildState> => {
    try {
      return await action(previous, form);
    } catch {
      return { ok: false, reason: "failed", message: childMessages.failed };
    }
  }, null);
  const handled = useRef<ChildState>(null);
  // Effects run again when the parent comes back to this page, which must not move focus a second time.
  useEffect(() => {
    if (!state || handled.current === state) return;
    handled.current = state;
    onResult(state);
  });
  return {
    error: state && !state.ok ? state : null,
    pending,
    submit,
    // Sent by hand, because a form action clears the fields even when it fails.
    onSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      if (pending) return;
      const data = new FormData(event.currentTarget);
      startTransition(() => submit(data));
    },
  };
}

export function ActorFields({ actor }: { actor: ChildActor }) {
  return (
    <>
      <input type="hidden" name="actorUserId" value={actor.userId} />
      <input type="hidden" name="actorSessionId" value={actor.authSessionId} />
    </>
  );
}

export function NameField({ id, input, error, defaultValue }: {
  id: string;
  input: RefObject<HTMLInputElement | null>;
  /** A problem with the name itself. */
  error?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-base font-medium">Child’s full name</label>
      <input
        ref={input}
        id={id}
        name="name"
        defaultValue={defaultValue}
        autoComplete="off"
        maxLength={120}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={control}
      />
      <div role="alert">
        <ErrorText id={`${id}-error`} message={error} />
      </div>
    </div>
  );
}
