"use client";

import { useEffect } from "react";
import { secondary, ukDay } from "./format";

export function PrintButton() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const open = () => {
      // The page may have been open since yesterday.
      for (const element of document.querySelectorAll("[data-print-date]")) element.textContent = ukDay(new Date().toISOString());
      opened = [...document.querySelectorAll<HTMLDetailsElement>("details[data-current]:not([open])")];
      for (const element of opened) element.open = true;
    };
    const close = () => {
      document.documentElement.removeAttribute("data-safety");
      for (const element of opened) element.open = false;
      opened = [];
    };
    window.addEventListener("beforeprint", open);
    window.addEventListener("afterprint", close);
    return () => {
      window.removeEventListener("beforeprint", open);
      window.removeEventListener("afterprint", close);
    };
  }, []);
  // The safety sheet is the record without its forms. The browser's own print command gives the full record.
  const print = (safety: boolean) => {
    document.documentElement.toggleAttribute("data-safety", safety);
    window.print();
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={secondary} onClick={() => print(true)}>Print safety sheet</button>
      <button type="button" className={secondary} onClick={() => print(false)}>Print full record</button>
    </div>
  );
}
