"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import type { NavItem, NavLink } from "@/content/nav";

export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  // Open state is tied to the page it was opened on, so navigating closes the menu without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (n: NavLink) => (
    <Link
      href={n.href}
      aria-current={n.href === pathname ? "page" : undefined}
      onClick={() => setOpenOn(null)}
      className="link-nav min-h-12 w-full content-center text-lg font-medium"
    >
      {n.label}
    </Link>
  );

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpenOn(open ? null : pathname)}
        className="grid size-12 place-items-center rounded-full border-2 border-ink transition-colors duration-150 hover:bg-ink hover:text-paper"
      >
        {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
      </button>
      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-b border-line bg-paper shadow-[0_18px_30px_-20px_rgba(6,69,29,0.35)]"
      >
        <ul className="wrap grid py-2">
          {items.map((n) => (
            <li key={n.label} className="border-b border-line py-1 last:border-0">
              {"href" in n ? (
                link(n)
              ) : (
                <>
                  <p className="pt-2 text-sm font-semibold text-gold-ink">{n.label}</p>
                  <ul className="pl-3">
                    {n.items.map((l) => <li key={l.href}>{link(l)}</li>)}
                  </ul>
                </>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
