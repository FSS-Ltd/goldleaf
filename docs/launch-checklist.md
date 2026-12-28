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
- [ ] Family forms: an approved portal privacy notice covering health and faith information, at an https link. The current public notice covers enquiries only. Forms stay closed until this is entered at `/admin/forms`.
- [ ] Family forms: published Terms and Conditions, at an https link. Form 1 asks parents to agree to them.
- [ ] Family forms: how long to keep signed forms after a child leaves, and who may erase one.
- [ ] Family forms: wording for families who join after January 2027. Form 1 mentions "Friday 1st January" and "January 2027 fees".

Website overview, 28 December 2026: confirm before publishing
- [ ] Primary: subjects taught.
- [ ] Primary: home-educated children, schoolchildren or both. The form asks which, and the page does not say.
- [ ] Primary: venue. The home page introduction says Ashford, Kent.
- [ ] Primary: days, times and start date. The site says the start date is to be confirmed (`content/faq.ts`, Primary page).
- [ ] All tutoring: what happens when a session is cancelled or Goldleaf is closed. Fees cover all 52 weeks and the site does not answer this yet.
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
