"use client";

import { useEffect } from "react";
import { secondary } from "./format";

export function PrintButton() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const open = () => {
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
