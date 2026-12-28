"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { NavItem } from "@/content/nav";

export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  // Open state is tied to the page it was opened on, so navigating closes the panel without an effect.
  const [state, setState] = useState<{ index: number; on: string } | null>(null);
  const open = state?.on === pathname ? state.index : null;
  const close = () => setState(null);
  const current = (href: string) => (href === pathname ? "page" : undefined);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setState(null);
      document.getElementById(`nav-button-${open}`)?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!(e.target as Element).closest(`[data-nav-group="${open}"]`)) setState(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <nav aria-label="Main" className="hidden items-center gap-x-4 whitespace-nowrap text-base font-medium lg:flex xl:gap-x-7">
      {items.map((item, i) =>
        "href" in item ? (
          <Link key={item.href} href={item.href} aria-current={current(item.href)} onClick={close} className="link-nav py-2">
            {item.label}
          </Link>
        ) : (
          <div
            key={item.label}
            data-nav-group={i}
            className="relative"
            // relatedTarget is null when Safari handles a click on a link, so only a real focus move closes.
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
            }}
          >
            <button
              type="button"
              id={`nav-button-${i}`}
              aria-expanded={open === i}
              aria-controls={`nav-panel-${i}`}
              data-current={item.items.some((l) => l.href === pathname) || undefined}
              onClick={() => setState(open === i ? null : { index: i, on: pathname })}
              className="link-nav cursor-pointer py-2"
            >
              {item.label}
              <ChevronDown aria-hidden="true" className={`ml-1 inline size-4 motion-safe:transition-transform ${open === i ? "rotate-180" : ""}`} />
            </button>
            <ul
              id={`nav-panel-${i}`}
              hidden={open !== i}
              className="absolute left-0 top-full z-40 mt-3 min-w-64 rounded-card border border-line bg-paper p-2 shadow-[0_18px_30px_-20px_rgba(6,69,29,0.35)]"
            >
              {item.items.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={current(l.href)} onClick={close} className="link-nav min-h-11 w-full content-center px-3">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ),
      )}
    </nav>
  );
}
