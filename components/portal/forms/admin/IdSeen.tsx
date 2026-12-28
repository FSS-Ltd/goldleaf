"use client";

import { useOptimistic, useState, useTransition } from "react";

export type SaveIdSeen = (input: { submissionId: string; index: number; seen: boolean }) => Promise<{ ok: boolean }>;

/** One control per person. It records the tick on every signer's form that lists them. */
export function IdSeen({ name, ticks, seen, save }: {
  name: string;
  ticks: { submissionId: string; index: number }[];
  seen: boolean;
  save: SaveIdSeen;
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
      for (const tick of ticks) {
        const result = await save({ ...tick, seen: next }).catch(() => ({ ok: false }));
        if (!result.ok) setFailed(true);
      }
    });
  }

  return (
    <div className="shrink-0">
      <label className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border border-[#06451d] bg-white px-4 text-sm text-[#06451d] has-checked:bg-[#06451d] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#06451d] active:translate-y-px print:hidden">
        <input type="checkbox" checked={shown} aria-busy={pending} onChange={(event) => change(event.target.checked)} className="size-5 shrink-0 accent-[#06451d] checked:accent-white" />
        <span>Photo ID seen<span className="sr-only"> for {name}</span></span>
      </label>
      <p className="hidden text-sm print:block">{shown ? "Photo ID seen" : "Photo ID not seen"}</p>
      <p role="status" className={`text-sm print:hidden ${failed ? "text-red-800" : ""}`}>
        {pending ? "Saving…" : failed ? "Not saved. Try again." : ""}
      </p>
    </div>
  );
}
