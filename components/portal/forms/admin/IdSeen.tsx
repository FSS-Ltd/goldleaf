"use client";

import { useOptimistic, useState, useTransition } from "react";

export function IdSeen({ name, submissionId, index, seen, save }: {
  name: string;
  submissionId: string;
  index: number;
  seen: boolean;
  save: (input: { submissionId: string; index: number; seen: boolean }) => Promise<{ ok: boolean }>;
}) {
  const [shown, setShown] = useOptimistic(seen);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function change(next: boolean) {
    // Ignored rather than disabled, so keyboard focus stays on the box.
    if (pending) return;
    setFailed(false);
    startTransition(async () => {
      setShown(next);
      const result = await save({ submissionId, index, seen: next }).catch(() => ({ ok: false }));
      if (!result.ok) setFailed(true);
    });
  }

  return (
    <div>
      <label className="inline-flex min-h-11 items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          checked={shown}
          aria-busy={pending}
          onChange={(event) => change(event.target.checked)}
          className="size-5 accent-[#06451d] print:appearance-auto"
        />
        Photo ID seen: {name}
      </label>
      <p role="status" className={`text-sm print:hidden ${failed ? "text-red-800" : ""}`}>
        {pending ? "Saving…" : failed ? "Not saved. Try again." : ""}
      </p>
    </div>
  );
}
