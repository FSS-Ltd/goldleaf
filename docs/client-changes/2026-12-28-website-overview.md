# Client website overview, 28 December 2026

Source: client-supplied `Goldleaf-Website-Overview.pdf` (SHA-256 `ba9303666e21c573a930e6316cb3a008231c2543457f8e56b321a9bd57ce3263`). This records implementation, not production deployment. Design: [DESIGN.md](../DESIGN.md#website-overview-update-december-2026).

| PDF section | Implementation |
| --- | --- |
| 1 At a glance | `content/products.ts`, `content/site.ts` |
| 2 Menu and home page | `content/nav.ts`, `components/Header.tsx`, `DesktopNav.tsx`, `MobileNav.tsx`, `app/(public)/page.tsx` |
| 3 Early Years | `app/(public)/tutoring/early-years/page.tsx`, `components/PricingTable.tsx`, `FoundingBand.tsx` |
| 4 Primary | `app/(public)/tutoring/primary/page.tsx`, `components/PrimaryPricingTable.tsx`, `lib/pricing.ts` |
| 5 Home Education, faith package | `app/(public)/home-education/`, `app/(public)/tutoring/page.tsx` |
| 6 Books | `app/(public)/books/page.tsx` |
| 7 Free Resources, About | `app/(public)/free-resources/page.tsx`, `app/(public)/about/page.tsx` |
| 8 Forms, privacy, footer | `app/(public)/enquire/`, `components/WaitlistForm.tsx`, `lib/waitlist-schema.ts`, `app/(public)/privacy/page.tsx`, `components/Footer.tsx` |
| 9 To confirm | Not published as fact. Listed in the [launch checklist](../launch-checklist.md) |

## Additions beyond the overview

- "All tutoring prices" in the Tutoring menu, because Pricing left the top level.
- Free Resources lists five books and rhymes from the first Early Years unit, already public on How we teach.
- New wording for client approval: "Find your route", "Tutoring opens first. Home Education and Books are still growing.", "Hear when the Readers arrive", the Primary FAQ answers other than 11+, and the waiting-list section of the privacy notice.
- Fixed a scroll bug that also affects the live site: the logo link could land part way down the home page (`data-scroll-behavior` in `app/layout.tsx`).

## Evidence, 28 December 2026

- Unit tests 158 passed. Playwright 55 passed, using installed Chrome.
- Local production build, 13 pages audited: 0 failures. Public pages: no serious accessibility violations, no horizontal overflow at 390px or 1440px, phone largest paint 1.2 seconds or less, layout shift 0.
- The enquiry form was submitted with JavaScript off. The founding-open state was checked with a temporary override, since removed.
- Independent blind critic: 6.55, then 7.0 out of 10 after fixes. Small later fixes were not re-scored. The 8 out of 10 target is not met. Main gaps: no photographs, the 3D hero and 404 scenes, and page transitions.
- Not checked: real email delivery from the new forms, and a screen reader.
