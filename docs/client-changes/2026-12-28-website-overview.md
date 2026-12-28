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
