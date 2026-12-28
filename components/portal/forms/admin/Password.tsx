"use client";

import { useState } from "react";
import { secondary } from "./format";

export function Password({ value }: { value: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span aria-live="polite" className="[overflow-wrap:anywhere]">
        {shown ? value : <><span className="print:hidden">Hidden</span><span className="hidden print:inline">Not printed</span></>}
      </span>
      <button type="button" className={`${secondary} print:hidden`} onClick={() => setShown(!shown)}>
        {shown ? "Hide password" : "Show password"}
      </button>
    </div>
  );
}
