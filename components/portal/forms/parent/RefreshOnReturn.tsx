"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Saving a draft does not revalidate, and browser Back shows the page as it was, so ask again on return. */
export function RefreshOnReturn() {
  const router = useRouter();
  const left = useRef(false);
  useEffect(() => {
    if (left.current) router.refresh();
    return () => { left.current = true; };
  }, [router]);
  return null;
}
