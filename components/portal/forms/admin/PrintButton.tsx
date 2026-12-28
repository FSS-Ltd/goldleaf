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
  return (
    <button type="button" className={secondary} onClick={() => window.print()}>
      Print record
    </button>
  );
}
