# Design doc: Goldleaf Tutoring public site

Portal design references: [staff and parent mockup archive](portal-mockups/README.md). These are dated concepts, not implemented public-site or portal features; their historical examples are design references; the current 105-minute routine is in `content/session.ts`.

Status: approved plan, build in progress. Branch: `feat/public-site`.

## Problem
Goldleaf Learning (owner Deborah Ntagengwa) starts 1:1 play-based tutoring for 2 to 4 year olds in Ashford. Parents find tutors through local search and word of mouth, then judge trust in seconds on a phone. The site must rank for local searches, explain the offer, show honest pricing, and turn a visit into an enquiry. First 5 families get a founding rate.

Source of truth for business facts: the client's "Goldleaf Learning Business Plan" PDF.

## Architecture
- Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4 (`@theme` tokens in `app/globals.css`).
- Public pages use a static shell; live founding availability streams at request time.
- Rates and business facts live in `content/` and `lib/pricing.ts`; founding availability comes from a restricted database view. No CMS.
- Enquiries: a server action validates with zod, then sends a plain-text email through Resend.
- Hosting: Vercel. Analytics: `@vercel/analytics` (cookieless, no banner).

Key decisions
- Founding offer: 5 places at 50 pounds a session until Easter 2027, then 56 pounds a session while the family stays. Standard rate 60 pounds a session. Shown side by side, as the plan requires.
- Service-area business: no street address in markup or schema.
- Trust claims (DBS, insurance, safeguarding policy) are flags in `content/site.ts` and render only when true.
- No Ofsted claims anywhere. The client's legal position is still to be confirmed with the local authority.
- Body font Lexend (designed for reading fluency, on-message for a reading tutor). Display font Fraunces.

## Data model
Founding inventory and family IDs are stored in Neon; the public site reads only aggregate availability. Typed content: `site`, `progression`, `session`, `faq`. Enquiry payload (never stored): parent name, email, optional phone, child age (2 to 11), area, optional message, consent; for ages 2 to 4 days wanted (1 to 5) and location (home, church, unsure); for ages 5 to 11 sessions wanted (1 to 4), subjects needed and home-educated or at school. Waiting-list payload (never stored): email, product, consent. The child's name is not collected.

## Failure modes
- Resend down or key missing in production: the form shows an error with the contact email as a fallback. The message is not lost silently.
- Honeypot filled: fake success, nothing sent.
- JavaScript disabled: the form posts natively through the server action.
- Scroll-driven animation unsupported: the stage path renders fully drawn.

## Security and privacy
- zod validation server side. Honeypot field. Form contents are never logged.
- No secrets in the repo. `.env.example` lists names only.
- UK GDPR notice at `/privacy`, approved by the client. Enquiries without a booking are deleted after 12 months (manual process, noted in launch checklist).

## Rollout and rollback
Vercel preview first, client review, then production on the client's domain. Rollback is a redeploy of the previous Vercel deployment.

## Success metrics
Enquiries a week, founding places filled, Lighthouse mobile at least 95 in all four categories, page one for "phonics tutor Ashford" within 3 months.

## Website overview update, December 2026

Branch: `feat/website-overview`. Source: the client's "Website overview" PDF, 28 December 2026. Section by section record: [client change log](client-changes/2026-12-28-website-overview.md).

### Problem
Goldleaf now offers more than tutoring for ages 2 to 4. The site describes one service, so families with a 5 to 11 year old, and families who teach at home, leave without finding what is for them.

### Pages
| Route | Job |
|---|---|
| `/` | Send each family down one of three routes: Tutoring, Home Education, Books |
| `/tutoring` | Compare both services, two labelled price tables, how fees work, faith package |
| `/tutoring/early-years` | The former home page content, ages 2 to 4 |
| `/tutoring/primary` | One to one tutoring, ages 5 to 11 |
| `/home-education/explorers` | Explorers with a waiting list |
| `/home-education/curriculum` | Curriculum, "Tell me when it is ready" |
| `/books` | Goldleaf Readers, Christian themes stated plainly |
| `/free-resources` | Link to Instagram |

`/home-education` redirects to Explorers. `/how-we-teach` stays, linked from Early Years and the footer, because the new menu leaves it out.

### Decisions
- Menu matches the client's order. "All tutoring prices" is the one addition, because Pricing leaves the top level.
- Growth shows status. The three home routes hang on the existing vine: Tutoring has the most leaves because it opens first, Home Education has fewer, Books is a seed. This carries the one signature moment (the stage path) to the home page without a new effect.
- The founding offer and small groups always carry "ages 2 to 4 only". The founding button leaves shared bands and appears only on Early Years.
- Waiting lists reuse the enquiry route: zod validation, honeypot, one plain-text email to Goldleaf through Resend. Nothing is stored and there is no new service. Ceiling: Goldleaf keeps the list by hand. Move to a mailing service when it outgrows an inbox.
- Location is asked only for ages 2 to 4, because the Primary venue is unconfirmed.
- Unknowns stay unknown. Primary start date reads "to be confirmed"; the faith package price and Explorers price are not stated.

### Failure modes
- Waiting-list email fails: the form shows an error with the contact address, as the enquiry form does.
- JavaScript disabled: both forms post natively. Age-specific questions show through CSS, and the server ignores answers for the other age group.

### Privacy
Waiting-list consent is separate from enquiry consent, covers one named product, and can be withdrawn by email. The privacy notice says what is collected, why and for how long. The wording needs client approval.

### Rollout and rollback
Pull request, preview, client confirms the open points in the launch checklist, then merge. Merging to `main` deploys to production. Rollback is a revert of the merge. No database or environment change.

### Success metrics
Enquiries for ages 5 to 11, waiting-list sign-ups per product, and Early Years enquiries no lower than before.
