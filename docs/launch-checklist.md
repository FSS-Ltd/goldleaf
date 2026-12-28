# Launch checklist (inputs needed from the client)

Environment (Vercel project settings)
- [ ] `NEXT_PUBLIC_SITE_URL` set to the live domain. If missing, the sitemap and canonical URLs point at localhost.
- [x] One explicitly authorised production enquiry was sent and the user confirmed receipt outside spam on 12 November 2026. Enquiries use admin@goldleaf.education by default (`content/site.ts`), also shown as the fallback contact. This does not verify invitation or invoice-notification mail or authorise further sends.

Content
- [ ] Confirm the town. Ashford, Kent is assumed (`content/site.ts`, `area`).
- [ ] Tutor bio and photo (`content/site.ts`, `tutor`). No invented qualifications.
- [ ] Confirm the founding offer wording: 5 places, 25 pounds an hour until Easter 2027, then 28 pounds an hour. The admin family workspace implements founding selection and release; see the [database runbook](../db/README.md). The wording still needs client confirmation.
- [ ] Confirm whether singing is part of Goldleaf or Orah Vocal Coaching (open question in the business plan).
- [ ] Privacy notice approved by the client. Check whether ICO registration is needed.
- [ ] Family forms: client approval of the families' part of `/privacy` and of `/terms`.
- [ ] Family forms: the company's registered address and number for the Terms (`content/site.ts`, `legal`). Terms agreed online must give the trader's address.
- [ ] Family forms: a contact telephone number for the Terms, if Goldleaf has one.
- [ ] Family forms: before each child's first session, email the parent the Terms and the agreed fee. The law asks for a copy they can keep.
- [ ] A short written policy on how Goldleaf handles safeguarding information. The privacy notice relies on a legal condition that needs one.
- [ ] Check the supplier agreements (Vercel, Clerk, Resend, Neon) apply to the plans in use.
- [ ] Family forms: once the documents are approved and the address is in place, open the forms at `/admin/forms`.
- [ ] Give families the holiday closure dates. The Terms say announced closures carry no credit.
- [ ] Set a yearly reminder to delete records that have passed the periods in the privacy notice. Deletion is manual.
- [ ] Family forms: wording for families who join after January 2027. Form 1 mentions "Friday 1st January" and "January 2027 fees".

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
