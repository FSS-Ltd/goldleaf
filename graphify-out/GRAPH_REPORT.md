# Graph Report - .  (2026-12-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1011 nodes · 1259 edges · 49 communities detected
- Extraction: 61% EXTRACTED · 39% INFERRED · 0% AMBIGUOUS · INFERRED: 482 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 130|Community 130]]
- [[_COMMUNITY_Community 253|Community 253]]
- [[_COMMUNITY_Community 254|Community 254]]
- [[_COMMUNITY_Community 255|Community 255]]
- [[_COMMUNITY_Community 256|Community 256]]
- [[_COMMUNITY_Community 257|Community 257]]
- [[_COMMUNITY_Community 258|Community 258]]
- [[_COMMUNITY_Community 259|Community 259]]
- [[_COMMUNITY_Community 260|Community 260]]
- [[_COMMUNITY_Community 261|Community 261]]
- [[_COMMUNITY_Community 262|Community 262]]
- [[_COMMUNITY_Community 263|Community 263]]
- [[_COMMUNITY_Community 264|Community 264]]
- [[_COMMUNITY_Community 265|Community 265]]
- [[_COMMUNITY_Community 266|Community 266]]

## God Nodes (most connected - your core abstractions)
1. `requirePortalIdentity()` - 87 edges
2. `portalDatabase()` - 87 edges
3. `GET()` - 29 edges
4. `requireActionActor()` - 25 edges
5. `requireRole()` - 20 edges
6. `trim()` - 18 edges
7. `saveDraft()` - 12 edges
8. `signForm()` - 12 edges
9. `PORTAL-CONCEPTS: implemented design archive only` - 11 edges
10. `actor()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `signForm()` --calls--> `signatureConfirmation()`  [INFERRED]
  app/(portal)/(provider)/parent/forms/actions.ts → lib/portal/forms/definition.ts
- `GET()` --calls--> `field()`  [INFERRED]
  app/api/portal/events/route.ts → components/portal/auth/AccountProfile.tsx
- `acceptPortalInvitation()` --calls--> `parseInvitationCookie()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts
- `acceptPortalInvitation()` --calls--> `invitationDestination()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts
- `PortalLanding()` --calls--> `getActiveMemberships()`  [INFERRED]
  app/(portal)/(provider)/portal/page.tsx → lib/portal/access.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (80): getActiveMemberships(), requirePortalIdentity(), listAdminForms(), readAdminChildForms(), writeFormsGate(), email(), readBillingSettings(), saveBillingSettings() (+72 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (27): requestChangeAction(), sendEnquiry(), hasAgreed(), signatureConfirmation(), count(), enquiryMail(), fieldErrors(), formDataToObject() (+19 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (48): Founding inventory and aggregate view, Founding role provisioning, Founding slot seed, Launch checklist, Local adapter QA evidence, Goldleaf portal concept brief and design references, Portal completion acceptance evidence, Portal data inventory and policy draft (+40 more)

### Community 3 - "Community 3"
Cohesion: 0.09
Nodes (31): requireActionActor(), matchesActionActor(), actor(), changeFounding(), createFamily(), createSession(), registerChild(), resendInvitation() (+23 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (27): values(), fact(), line(), sub(), uid(), Signed(), isBlankRow(), allergyLine() (+19 more)

### Community 5 - "Community 5"
Cohesion: 0.09
Nodes (30): AccountIdentitySummary(), addChild(), alreadySaved(), failure(), isParent(), notAdded(), refused(), refusedWrite() (+22 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (13): childRows(), named(), pick(), FormsCard(), displayRows(), formsDueLine(), formStatus(), nextAction() (+5 more)

### Community 7 - "Community 7"
Cohesion: 0.09
Nodes (25): checkPayment(), invoiceError(), issueSavedInvoice(), notifyParent(), optional(), prepareNotifications(), previewDraft(), required() (+17 more)

### Community 8 - "Community 8"
Cohesion: 0.16
Nodes (15): markAdminMessages(), markForRole(), markParentMessages(), markStaffMessages(), resolveRequestAction(), sendAdminMessage(), sendForRole(), sendParentMessage() (+7 more)

### Community 9 - "Community 9"
Cohesion: 0.19
Nodes (15): InvoiceContextChangedError, translateInvoiceError(), assertInvoiceFingerprint(), invoiceFingerprint(), BillingConfigurationError, calculateInvoiceTotals(), InvoiceQuoteMismatchError, quoteDraftLines() (+7 more)

### Community 10 - "Community 10"
Cohesion: 0.14
Nodes (8): authDestination(), getPortalIdentity(), getPortalSession(), AccountContent(), PortalLanding(), SignInContent(), portalSessionState(), verifiedIdentity()

### Community 11 - "Community 11"
Cohesion: 0.28
Nodes (12): previewDraftAction(), publishDraftAction(), saveDraftAction(), saveNoteAction(), updateSessionAction(), message(), previewDraftFor(), publishDraftFor() (+4 more)

### Community 12 - "Community 12"
Cohesion: 0.15
Nodes (7): close(), closeOpenDialog(), openPortalEventStream(), openEventStream(), configurePortalTransport(), localPortalTransport(), validDatabase()

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (7): supportedAuthFactors(), SignInForm(), SignUpForm(), SsoCallback(), useProtectGate(), useSignInFlow(), useSignUpFlow()

### Community 14 - "Community 14"
Cohesion: 0.19
Nodes (9): deliverClaim(), answersOf(), errorsOf(), field(), fieldsOf(), submit(), createPayload(), retryAt() (+1 more)

### Community 15 - "Community 15"
Cohesion: 0.15
Nodes (6): parseDecimalMinorUnits(), parsePortalEvent(), consumePortalEvents(), PaymentForm(), decode(), usePaymentRecovery()

### Community 16 - "Community 16"
Cohesion: 0.15
Nodes (8): listFamilies(), revokeAcceptedMember(), membershipRemovalKey(), removeScopedMembership(), form(), revoke(), onboardingScopeKey(), AdminHome()

### Community 17 - "Community 17"
Cohesion: 0.22
Nodes (8): acceptPortalInvitation(), exchangeInvitation(), encodeInvitationCookie(), invitationDestination(), parseInvitationCookie(), acceptInvitation(), Portal scoped access SQL, Portal access SQL tests

### Community 18 - "Community 18"
Cohesion: 0.2
Nodes (4): tierLabel(), pounds(), quantityLabel(), invoiceDate()

### Community 19 - "Community 19"
Cohesion: 0.2
Nodes (5): AccountProfileContent(), field(), ResetPasswordTask(), useAccountProfile(), useAccountVerification()

### Community 20 - "Community 20"
Cohesion: 0.22
Nodes (3): render(), mountSeedling(), shadowTexture()

### Community 21 - "Community 21"
Cohesion: 0.29
Nodes (1): ErrorPage()

### Community 22 - "Community 22"
Cohesion: 0.38
Nodes (4): quoteInvoice(), monthly(), roundTo5(), weekly()

### Community 23 - "Community 23"
Cohesion: 0.38
Nodes (2): Data(), Page()

### Community 24 - "Community 24"
Cohesion: 0.4
Nodes (2): changed(), updateLine()

### Community 29 - "Community 29"
Cohesion: 0.5
Nodes (2): organisationSchema(), url()

### Community 30 - "Community 30"
Cohesion: 0.5
Nodes (1): Layout()

### Community 31 - "Community 31"
Cohesion: 0.67
Nodes (2): cssString(), printCss()

### Community 33 - "Community 33"
Cohesion: 0.67
Nodes (2): selectTodaySessions(), ukDayKey()

### Community 34 - "Community 34"
Cohesion: 0.83
Nodes (4): Portal scoped event notifications, Role-fenced portal invalidation, Role-scoped messaging views, Family messaging database foundation

### Community 39 - "Community 39"
Cohesion: 0.67
Nodes (1): PrintButton()

### Community 42 - "Community 42"
Cohesion: 1.0
Nodes (2): clearPaymentStorage(), signOutAndClearPaymentStorage()

### Community 44 - "Community 44"
Cohesion: 0.67
Nodes (1): LearningConflictError

### Community 45 - "Community 45"
Cohesion: 1.0
Nodes (2): protectSdkUrl(), runProtectWidget()

### Community 130 - "Community 130"
Cohesion: 1.0
Nodes (1): Client website update checklist

### Community 253 - "Community 253"
Cohesion: 1.0
Nodes (1): Staff delivery and atomic assignment SQL

### Community 254 - "Community 254"
Cohesion: 1.0
Nodes (1): Publication operation binding trigger

### Community 255 - "Community 255"
Cohesion: 1.0
Nodes (1): Draft alert data inventory

### Community 256 - "Community 256"
Cohesion: 1.0
Nodes (1): Planned parent child registration gap

### Community 257 - "Community 257"
Cohesion: 1.0
Nodes (1): Planned onboarding contacts gap

### Community 258 - "Community 258"
Cohesion: 1.0
Nodes (1): TUTORING: Compare Early Years and Primary, both price tables, how fees work, faith package

### Community 259 - "Community 259"
Cohesion: 1.0
Nodes (1): TUTORING-EARLY: Early Years page, ages 2 to 4 (former home page content)

### Community 260 - "Community 260"
Cohesion: 1.0
Nodes (1): TUTORING-PRIMARY: One to one tutoring, ages 5 to 11. Subjects, venue, times and start date unconfirmed

### Community 261 - "Community 261"
Cohesion: 1.0
Nodes (1): HOME-EDUCATION: Explorers and Curriculum pages; `/home-education` redirects to Explorers

### Community 262 - "Community 262"
Cohesion: 1.0
Nodes (1): BOOKS: Goldleaf Readers page

### Community 263 - "Community 263"
Cohesion: 1.0
Nodes (1): FREE-RESOURCES: Instagram link, five books and rhymes from the first unit

### Community 264 - "Community 264"
Cohesion: 1.0
Nodes (1): SITE-NAV: Grouped menu, desktop from the `lg` breakpoint and mobile below it

### Community 265 - "Community 265"
Cohesion: 1.0
Nodes (1): WAITLIST: Consented email sign-up for Explorers, Curriculum and Readers. Nothing stored: one email to Goldleaf per sign-up

### Community 266 - "Community 266"
Cohesion: 1.0
Nodes (1): PUBLIC-MAIL: One plain-text email to Goldleaf through Resend. Reuse for any public form

## Knowledge Gaps
- **44 isolated node(s):** `BillingConfigurationError`, `InvoiceQuoteMismatchError`, `Known limitation: archived 105-minute plan versus current 120-minute sessions`, `Parent desktop next-session card`, `Parent desktop learning overview` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 21`** (7 nodes): `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `ErrorPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (7 nodes): `page.tsx`, `page.tsx`, `page.tsx`, `page.tsx`, `page.tsx`, `Data()`, `Page()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (6 nodes): `DraftComposer.tsx`, `changed()`, `input()`, `preview()`, `save()`, `updateLine()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (5 nodes): `schema-org.ts`, `breadcrumbSchema()`, `faqSchema()`, `organisationSchema()`, `url()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (4 nodes): `layout.tsx`, `layout.tsx`, `layout.tsx`, `Layout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (4 nodes): `collectingName()`, `cssString()`, `printCss()`, `ChildRecord.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (4 nodes): `staff-today.ts`, `selectPrioritySession()`, `selectTodaySessions()`, `ukDayKey()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (3 nodes): `PrintButton.tsx`, `PrintButton.tsx`, `PrintButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (3 nodes): `payment-storage.ts`, `clearPaymentStorage()`, `signOutAndClearPaymentStorage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 44`** (3 nodes): `LearningConflictError`, `.constructor()`, `learning-errors.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 45`** (3 nodes): `protect-widget.ts`, `protectSdkUrl()`, `runProtectWidget()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 130`** (2 nodes): `Client website update checklist`, `session.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 253`** (1 nodes): `Staff delivery and atomic assignment SQL`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 254`** (1 nodes): `Publication operation binding trigger`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 255`** (1 nodes): `Draft alert data inventory`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 256`** (1 nodes): `Planned parent child registration gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 257`** (1 nodes): `Planned onboarding contacts gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 258`** (1 nodes): `TUTORING: Compare Early Years and Primary, both price tables, how fees work, faith package`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 259`** (1 nodes): `TUTORING-EARLY: Early Years page, ages 2 to 4 (former home page content)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 260`** (1 nodes): `TUTORING-PRIMARY: One to one tutoring, ages 5 to 11. Subjects, venue, times and start date unconfirmed`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 261`** (1 nodes): `HOME-EDUCATION: Explorers and Curriculum pages; `/home-education` redirects to Explorers`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 262`** (1 nodes): `BOOKS: Goldleaf Readers page`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 263`** (1 nodes): `FREE-RESOURCES: Instagram link, five books and rhymes from the first unit`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 264`** (1 nodes): `SITE-NAV: Grouped menu, desktop from the `lg` breakpoint and mobile below it`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 265`** (1 nodes): `WAITLIST: Consented email sign-up for Explorers, Curriculum and Readers. Nothing stored: one email to Goldleaf per sign-up`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 266`** (1 nodes): `PUBLIC-MAIL: One plain-text email to Goldleaf through Resend. Reuse for any public form`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `requirePortalIdentity()` connect `Community 0` to `Community 3`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 16`, `Community 17`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 3` to `Community 4`, `Community 5`, `Community 7`, `Community 10`, `Community 12`, `Community 16`, `Community 17`, `Community 19`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `getPortalIdentity()` connect `Community 10` to `Community 0`, `Community 3`, `Community 7`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 85 inferred relationships involving `requirePortalIdentity()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`requirePortalIdentity()` has 85 INFERRED edges - model-reasoned connections that need verification._
- **Are the 86 inferred relationships involving `portalDatabase()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`portalDatabase()` has 86 INFERRED edges - model-reasoned connections that need verification._
- **Are the 28 inferred relationships involving `GET()` (e.g. with `acceptPortalInvitation()` and `revokeAcceptedMember()`) actually correct?**
  _`GET()` has 28 INFERRED edges - model-reasoned connections that need verification._
- **Are the 24 inferred relationships involving `requireActionActor()` (e.g. with `createFamily()` and `changeFounding()`) actually correct?**
  _`requireActionActor()` has 24 INFERRED edges - model-reasoned connections that need verification._