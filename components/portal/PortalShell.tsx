import Image from "next/image";
import Link from "next/link";
import { MobileMore } from "./admin/MobileMore";
import { AccountMenu } from "./auth/AccountMenu";
import {
  Home,
  ReceiptText,
  Settings,
  Users,
  UserRound,
  CalendarDays,
  BookOpen,
  Baby,
  MessageSquare,
  ClipboardList,
} from "lucide-react";
import type { ReactNode } from "react";
import { PortalSessionGuard } from "./PortalSessionGuard";
import { PortalLiveUpdates } from "./events/PortalLiveUpdates";
import { MessageAttention } from "./MessageAttention";
import { getMessageAttention } from "@/lib/portal/message-attention";

type Section =
  | "home"
  | "today"
  | "staff"
  | "invoices"
  | "settings"
  | "billing"
  | "children"
  | "sessions"
  | "learning"
  | "messages"
  | "forms";
export async function PortalShell({
  role,
  userId,
  memberships,
  children,
  section = "home",
  live = true,
}: {
  role: "admin" | "parent" | "staff";
  userId: string;
  memberships: { role: "admin" | "parent" | "staff" }[];
  children: ReactNode;
  section?: Section;
  /** False on a page where a background refresh could replace what is being typed. */
  live?: boolean;
}) {
  const attention = await getMessageAttention(role);
  const admin = role === "admin";
  const staff = role === "staff";
  const home = admin ? "/admin/today" : staff ? "/staff" : "/parent";
  const title = admin ? "Families" : staff ? "Today" : "Your family portal";
  const links: {
    href: string;
    label: string;
    section: Section;
    icon: typeof Home;
  }[] = [
    ...(admin ? [{ href: "/admin/today", label: "Today", section: "today" as const, icon: Home }] : []),
    {
      href: admin ? "/admin" : home,
      label: admin ? "Families" : staff ? "Today" : "Home",
      section: "home",
      icon: admin ? Users : Home,
    },
    ...(admin
      ? [
          {
            href: "/admin/children",
            label: "Children",
            section: "children" as const,
            icon: Baby,
          },
          {
            href: "/admin/staff",
            label: "Team",
            section: "staff" as const,
            icon: UserRound,
          },
          {
            href: "/admin/forms",
            label: "Forms",
            section: "forms" as const,
            icon: ClipboardList,
          },
          {
            href: "/admin/messages",
            label: "Messages",
            section: "messages" as const,
            icon: MessageSquare,
          },
          {
            href: "/admin/invoices",
            label: "Invoices",
            section: "invoices" as const,
            icon: ReceiptText,
          },
          {
            href: "/admin/billing-settings",
            label: "Settings",
            section: "settings" as const,
            icon: Settings,
          },
        ]
      : staff
        ? [
            {
              href: "/staff/sessions",
              label: "Sessions",
              section: "sessions" as const,
              icon: CalendarDays,
            },
            {
              href: "/staff/messages",
              label: "Messages",
              section: "messages" as const,
              icon: MessageSquare,
            },
          ]
        : [
            {
              href: "/parent/sessions",
              label: "Sessions",
              section: "sessions" as const,
              icon: CalendarDays,
            },
            {
              href: "/parent/learning",
              label: "Learning",
              section: "learning" as const,
              icon: BookOpen,
            },
            {
              href: "/parent/forms",
              label: "Forms",
              section: "forms" as const,
              icon: ClipboardList,
            },
            {
              href: "/parent/messages",
              label: "Messages",
              section: "messages" as const,
              icon: MessageSquare,
            },
            {
              href: "/parent/billing",
              label: "Billing",
              section: "billing" as const,
              icon: ReceiptText,
            },
          ]),
  ];
  const current = links.find((link) => link.section === section);
  // On a phone the home card is the parent's route into forms, which have no tab of their own.
  const tab = role === "parent" && section === "forms" ? "home" : section;
  return (
    <div className="group/shell min-h-screen bg-[#fef8f3] text-[#06451d] md:pl-[232px]">
      <PortalSessionGuard userId={userId} />
      {live && <PortalLiveUpdates role={role} />}
      <a
        href="#main"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-lg bg-[#06451d] px-4 py-3 text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <aside className="hidden fixed inset-y-0 left-0 z-20 w-[232px] flex-col border-r border-[#e3d7c3] bg-[#f8f3ee] p-5 md:flex">
        <a
          href={home}
          className="block px-2 py-2"
        >
          <Image
            src="/brand/goldleaf-wordmark-trim.webp"
            alt="Goldleaf"
            width={1482}
            height={435}
            className="h-auto w-36"
          />
          <span className="mt-1 block text-xs text-[#35594a]">
            {admin
              ? "Admin portal"
              : staff
                ? "Staff portal"
                : "Your family portal"}
          </span>
        </a>
        <nav aria-label="Portal" className="mt-8 space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              aria-current={section === link.section ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-[#1b3022] ${section === link.section ? "bg-[#ecd081]" : ""}`}
            >
              <link.icon size={19} aria-hidden="true" />
              {link.label}
              {link.section === "messages" && <MessageAttention role={role} counts={attention} />}
            </Link>
          ))}
        </nav>
      </aside>
      <header className="flex h-16 items-center justify-between gap-3 border-b border-[#e3d7c3] px-5 md:px-10">
        <a
          href={current?.href ?? home}
          className="min-h-11 min-w-11 content-center truncate font-display text-xl md:text-sm"
        >
          {role === "parent" && section === "home" ? (
            <>
              <span className="md:hidden">
                <Image
                  src="/brand/goldleaf-wordmark-trim.webp"
                  alt="Goldleaf"
                  width={1482}
                  height={435}
                  className="h-auto w-24"
                />
                <span className="sr-only">parent portal home</span>
              </span>
              <span className="hidden md:inline">{title}</span>
            </>
          ) : section === "home" ? (
            title
          ) : (
            (current?.label ?? title)
          )}
        </a>
        <AccountMenu
          roles={memberships.map((membership) => membership.role)}
          currentRole={role}
        />
      </header>
      <main
        id="main"
        className="mx-auto max-w-7xl px-5 py-9 pb-28 max-md:group-has-[[data-editing]]/shell:pt-3 max-md:group-has-[[data-editing]]/shell:pb-0 md:px-10 md:pb-10"
      >
        {children}
      </main>
      {/* A form being filled in takes the whole phone screen; "All forms" is the way out. */}
      <nav
        aria-label="Portal"
        data-portal-tabs
        className="fixed inset-x-0 bottom-0 z-20 border-t border-[#e3d7c3] bg-[#f8f3ee] px-2 py-2 group-has-[[data-editing]]/shell:hidden md:hidden"
      >
        <div className="flex gap-1">
          {links
            // Forms stays off the phone tabs: parents use the home card, admins use More.
            .filter((link) => link.section !== "settings" && link.section !== "forms" && (!admin || (link.section !== "staff" && link.section !== "invoices")))
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                aria-current={
                  section === link.section ? "page" : tab === link.section ? "true" : undefined
                }
                className={`relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-xs font-medium text-[#1b3022] ${tab === link.section ? "bg-[#ecd081]" : ""}`}
              >
                <link.icon size={19} className="shrink-0" aria-hidden="true" />
                {link.label}
                {link.section === "messages" && <MessageAttention role={role} counts={attention} mobile />}
              </Link>
            ))}
          {admin && <MobileMore section={section} />}
        </div>
      </nav>
    </div>
  );
}
