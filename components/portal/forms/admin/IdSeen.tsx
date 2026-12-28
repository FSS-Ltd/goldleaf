"use client";

import { Check } from "lucide-react";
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
      <label className="relative inline-block cursor-pointer print:hidden">
        <input type="checkbox" checked={shown} aria-busy={pending} onChange={(event) => change(event.target.checked)} className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0" />
        <span className="pointer-events-none inline-flex min-h-12 min-w-40 items-center justify-center gap-2 rounded-lg border border-[#06451d] bg-white px-4 text-sm text-[#06451d] peer-checked:bg-[#06451d] peer-checked:text-white peer-hover:ring-1 peer-hover:ring-[#06451d] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#06451d] peer-active:translate-y-px">
          {shown && <Check size={18} aria-hidden="true" />}
          {shown ? "ID seen" : "ID not seen"}
          <span className="sr-only"> for {name}</span>
        </span>
      </label>
      <p className="hidden text-sm print:block">{shown ? "Photo ID seen" : "Photo ID not seen"}</p>
      <p role="status" className={`text-sm print:hidden ${failed ? "text-red-800" : ""}`}>
        {pending ? "Saving…" : failed ? "Not saved. Try again." : ""}
      </p>
    </div>
  );
}
