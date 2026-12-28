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
    <div>
      <label className="flex min-h-12 w-full max-w-xs items-center gap-3 rounded-lg border border-[#8a7a5c] bg-white px-3 print:hidden">
        <input type="checkbox" checked={shown} aria-busy={pending} onChange={(event) => change(event.target.checked)} className="size-6 shrink-0 accent-[#06451d]" />
        <span>Photo ID seen<span className="sr-only"> for {name}</span></span>
      </label>
      <p className="hidden print:block">{shown ? "Photo ID seen" : "Photo ID not seen"}</p>
      <p role="status" className={`text-sm print:hidden ${failed ? "text-red-800" : ""}`}>
        {pending ? "Saving…" : failed ? "Not saved. Try again." : ""}
      </p>
    </div>
  );
}
