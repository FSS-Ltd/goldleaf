import type { FormKey } from "@/lib/portal/forms/definition";

const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", year: "numeric" });
const moment = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export const ukDay = (iso: string) => day.format(new Date(iso));
export const ukMoment = (iso: string) => moment.format(new Date(iso));
export const telHref = (value: string) => `tel:${value.replace(/[^\d+]/g, "")}`;

export const shortTitles: Record<FormKey, string> = {
  registration: "Registration",
  collection: "Contacts and collection",
  health: "Health",
  about: "All About Me",
  photos: "Photo consent",
  faith: "Faith Moment (optional)",
};

export const card = "rounded-[14px] border border-[#e3d7c3] bg-white p-5 sm:p-6";
export const primary = "min-h-12 rounded-lg bg-[#06451d] px-5 py-3 text-sm font-medium text-white disabled:opacity-50";
export const secondary = "inline-flex min-h-12 items-center rounded-lg border border-[#06451d] bg-white px-5 py-3 text-sm font-medium text-[#06451d] disabled:opacity-50";
export const muted = "text-[#35594a]";
export const missingBox = "rounded-[14px] border-2 border-dashed border-[#8a7a5c] p-4";
