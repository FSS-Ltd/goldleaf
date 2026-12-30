# Launch checklist (inputs needed from the client)

Environment (Vercel project settings)
- [ ] `NEXT_PUBLIC_SITE_URL` set to the live domain. If missing, the sitemap and canonical URLs point at localhost.
- [x] One explicitly authorised production enquiry was sent and the user confirmed receipt outside spam on 12 November 2026. Enquiries use admin@goldleaf.education by default (`content/site.ts`), also shown as the fallback contact. This does not verify invitation or invoice-notification mail or authorise further sends.

Content
- [ ] Confirm the town. Ashford, Kent is assumed (`content/site.ts`, `area`).
- [x] Tutor bio: client wording received 28 December 2026 (`content/site.ts`, `tutor`).
- [ ] Tutor photo.
- [ ] Confirm the founding offer wording: ages 2 to 4 only, 5 places, 50 pounds a session until Easter 2027, then 56 pounds a session. The admin family workspace implements founding selection and release; see the [database runbook](../db/README.md). The wording still needs client confirmation.
- [ ] Confirm whether singing is part of Goldleaf or Orah Vocal Coaching (open question in the business plan).
- [ ] Privacy notice approved by the client. Check whether ICO registration is needed.
- [ ] Family forms: client approval of the families' part of `/privacy` and of `/terms`.
- [x] Family forms: the address for the Terms, given by the user on 29 December 2026 (`content/site.ts`, `legal`).
- [ ] Family forms: the company number for the Terms (`content/site.ts`, `legal`), and check the company name is exactly as registered.
- [ ] Add the town and postcode to the address at `/admin/billing-settings`. Invoices use it, and it holds only the street.
- [ ] Family forms: a contact telephone number for the Terms, if Goldleaf has one.
- [ ] Family forms: before each child's first session, email the parent the Terms and the agreed fee. The law asks for a copy they can keep.
- [ ] A short written policy on how Goldleaf handles safeguarding information. The privacy notice relies on a legal condition that needs one.
- [ ] Check the supplier agreements (Vercel, Clerk, Resend, Neon) apply to the plans in use.
- [x] Family forms: opened at `/admin/forms` by the client on 29 December 2026.
- [x] Family forms: `db/migrations/0026_parent_add_child.sql` and its grant applied to development and production on 30 December 2026, before merging the change that lets parents add their own child (`db/README.md`).
- [ ] Give families the holiday closure dates. The Terms say announced closures carry no credit.
- [ ] Set a yearly reminder to delete records that have passed the periods in the privacy notice. Deletion is manual.
- [ ] Family forms: wording for families who join after January 2027. Form 1 mentions "Friday 1st January" and "January 2027 fees".

Website overview, 28 December 2026: confirm before publishing
- [ ] Primary: subjects taught.
- [ ] Primary: home-educated children, schoolchildren or both. The form asks which, and the page does not say.
- [ ] Primary: venue. The home page introduction says Ashford, Kent.
- [ ] Primary: days, times and start date. The site says the start date is to be confirmed (`content/faq.ts`, Primary page).
- [ ] All tutoring: `/terms` now says what happens when a session is cancelled or Goldleaf is closed (credit or another session, except for closures announced a month ahead). Approve it with the rest of the Terms.
- [ ] Founding places left. The site reads the live count from the database.
- [ ] Early Years discounts: 5% at 4 days and 10% at 5 is live. An earlier plan was 5%, 10% and 15% at 3, 4 and 5 days (`lib/pricing.ts`).
- [ ] Explorers: price, launch date, and which editions launch first.
- [ ] Curriculum: free or paid.
- [ ] Faith package: price. The Tutoring page asks families to enquire for it.
- [ ] Waiting-list privacy wording approved by the client.
- [ ] Update "Starts 4 January 2027" and "Coming January 2027" once each has opened (`content/site.ts`, `content/products.ts`).

Trust flags (flip in `content/site.ts` only once true)
- [ ] `dbsEnhanced`
- [ ] `insured`
- [ ] `safeguardingPolicy`

Legal
- [ ] Confirm the registration position with the local authority early years team before launch. The site makes no Ofsted claims.

Local SEO (outside the codebase)
- [ ] Google Business Profile as a service-area business in Ashford, linked to the site.
- [ ] Submit the sitemap in Google Search Console.

Known local-only noise
- `/_vercel/insights/script.js` returns 404 locally. It resolves on Vercel.
