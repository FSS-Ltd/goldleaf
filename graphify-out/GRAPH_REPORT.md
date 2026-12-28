# Graph Report - portal-forms-admin-03653d  (2026-12-28)

## Scoped public site update (2026-12-28)

Graphify AST extraction was rerun over the 365 tracked script files after the family forms merge. Nine feature nodes (TUTORING, TUTORING-EARLY, TUTORING-PRIMARY, HOME-EDUCATION, BOOKS, FREE-RESOURCES, SITE-NAV, WAITLIST, PUBLIC-MAIL) come from `FEATURE_TREE.md` with source-linked references. `graph.json` now holds 987 nodes and 1252 edges and was re-clustered; the sections below predate that. Document, image and SQL nodes were kept and not re-extracted.

## Corpus Check
- 346 files · ~241,523 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 939 nodes · 1194 edges · 42 communities detected
- Extraction: 61% EXTRACTED · 39% INFERRED · 0% AMBIGUOUS · INFERRED: 468 edges (avg confidence: 0.78)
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
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 120|Community 120]]
- [[_COMMUNITY_Community 121|Community 121]]
- [[_COMMUNITY_Community 236|Community 236]]
- [[_COMMUNITY_Community 237|Community 237]]
- [[_COMMUNITY_Community 238|Community 238]]
- [[_COMMUNITY_Community 239|Community 239]]
- [[_COMMUNITY_Community 240|Community 240]]
- [[_COMMUNITY_Community 241|Community 241]]
- [[_COMMUNITY_Community 242|Community 242]]

## God Nodes (most connected - your core abstractions)
1. `requirePortalIdentity()` - 86 edges
2. `portalDatabase()` - 86 edges
3. `GET()` - 28 edges
4. `requireActionActor()` - 26 edges
5. `requireRole()` - 20 edges
6. `trim()` - 19 edges
7. `saveDraft()` - 13 edges
8. `signForm()` - 12 edges
9. `PORTAL-CONCEPTS: implemented design archive only` - 11 edges
10. `actor()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `field()`  [INFERRED]
  app/api/portal/events/route.ts → components/portal/auth/AccountProfile.tsx
- `acceptPortalInvitation()` --calls--> `parseInvitationCookie()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts
- `acceptPortalInvitation()` --calls--> `acceptInvitation()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitations.ts
- `acceptPortalInvitation()` --calls--> `invitationDestination()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts
- `PortalLanding()` --calls--> `getActiveMemberships()`  [INFERRED]
  app/(portal)/(provider)/portal/page.tsx → lib/portal/access.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (77): getActiveMemberships(), requirePortalIdentity(), listAdminForms(), readAdminChildForms(), writeFormsGate(), email(), readBillingSettings(), saveBillingSettings() (+69 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (35): AccountIdentitySummary(), values(), fact(), line(), sub(), uid(), Signed(), isBlankRow() (+27 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (48): Founding inventory and aggregate view, Founding role provisioning, Founding slot seed, Launch checklist, Local adapter QA evidence, Goldleaf portal concept brief and design references, Portal completion acceptance evidence, Portal data inventory and policy draft (+40 more)

### Community 3 - "Community 3"
Cohesion: 0.09
Nodes (28): alreadySaved(), failure(), isParent(), refused(), refusedWrite(), saveDraft(), signForm(), ageFrom() (+20 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (22): requestChangeAction(), sendEnquiry(), fieldErrors(), formDataToObject(), getBoundEventToken(), needsReload(), acknowledgeMessage(), current() (+14 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (25): requireActionActor(), matchesActionActor(), actor(), changeFounding(), createFamily(), createSession(), registerChild(), resendInvitation() (+17 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (14): childRows(), named(), pick(), FormsCard(), displayRows(), formsDueLine(), formStatus(), nextAction() (+6 more)

### Community 7 - "Community 7"
Cohesion: 0.13
Nodes (20): previewDraftAction(), publishDraftAction(), resolveRequestAction(), saveDraftAction(), saveNoteAction(), updateSessionAction(), current(), submit() (+12 more)

### Community 8 - "Community 8"
Cohesion: 0.14
Nodes (19): checkPayment(), invoiceError(), issueSavedInvoice(), notifyParent(), optional(), prepareNotifications(), previewDraft(), required() (+11 more)

### Community 9 - "Community 9"
Cohesion: 0.12
Nodes (10): authDestination(), getPortalIdentity(), getPortalSession(), sendInvoiceMail(), deliverInvoiceNotification(), AccountContent(), PortalLanding(), SignInContent() (+2 more)

### Community 10 - "Community 10"
Cohesion: 0.19
Nodes (15): InvoiceContextChangedError, translateInvoiceError(), assertInvoiceFingerprint(), invoiceFingerprint(), BillingConfigurationError, calculateInvoiceTotals(), InvoiceQuoteMismatchError, quoteDraftLines() (+7 more)

### Community 11 - "Community 11"
Cohesion: 0.12
Nodes (9): listFamilies(), revokeAcceptedMember(), membershipRemovalKey(), removeScopedMembership(), form(), revoke(), onboardingScopeKey(), AdminHome() (+1 more)

### Community 12 - "Community 12"
Cohesion: 0.15
Nodes (7): supportedAuthFactors(), SignInForm(), SignUpForm(), SsoCallback(), useProtectGate(), useSignInFlow(), useSignUpFlow()

### Community 13 - "Community 13"
Cohesion: 0.19
Nodes (9): deliverClaim(), answersOf(), errorsOf(), field(), fieldsOf(), submit(), createPayload(), retryAt() (+1 more)

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (6): parseDecimalMinorUnits(), parsePortalEvent(), consumePortalEvents(), PaymentForm(), decode(), usePaymentRecovery()

### Community 15 - "Community 15"
Cohesion: 0.2
Nodes (5): readFamilyInvoice(), Data(), Page(), Print(), NotFound()

### Community 16 - "Community 16"
Cohesion: 0.17
Nodes (5): quantityLabel(), tierLabel(), pounds(), quantityLabel(), invoiceDate()

### Community 17 - "Community 17"
Cohesion: 0.22
Nodes (3): render(), mountSeedling(), shadowTexture()

### Community 18 - "Community 18"
Cohesion: 0.39
Nodes (8): markAdminMessages(), markForRole(), markParentMessages(), markStaffMessages(), sendAdminMessage(), sendForRole(), sendParentMessage(), sendStaffMessage()

### Community 19 - "Community 19"
Cohesion: 0.29
Nodes (5): AccountProfile(), AccountProfileContent(), field(), useAccountProfile(), useAccountVerification()

### Community 20 - "Community 20"
Cohesion: 0.32
Nodes (5): openPortalEventStream(), openEventStream(), configurePortalTransport(), localPortalTransport(), validDatabase()

### Community 21 - "Community 21"
Cohesion: 0.29
Nodes (1): ErrorPage()

### Community 22 - "Community 22"
Cohesion: 0.38
Nodes (4): Home(), faqSchema(), organisationSchema(), url()

### Community 23 - "Community 23"
Cohesion: 0.38
Nodes (5): acceptPortalInvitation(), exchangeInvitation(), encodeInvitationCookie(), invitationDestination(), parseInvitationCookie()

### Community 25 - "Community 25"
Cohesion: 0.47
Nodes (4): quoteInvoice(), monthly(), roundTo5(), weekly()

### Community 28 - "Community 28"
Cohesion: 0.5
Nodes (1): Layout()

### Community 29 - "Community 29"
Cohesion: 0.67
Nodes (2): cssString(), printCss()

### Community 31 - "Community 31"
Cohesion: 0.67
Nodes (2): selectTodaySessions(), ukDayKey()

### Community 32 - "Community 32"
Cohesion: 0.83
Nodes (4): Portal scoped event notifications, Role-fenced portal invalidation, Role-scoped messaging views, Family messaging database foundation

### Community 35 - "Community 35"
Cohesion: 0.67
Nodes (1): LearningConflictError

### Community 38 - "Community 38"
Cohesion: 0.67
Nodes (1): PrintButton()

### Community 41 - "Community 41"
Cohesion: 1.0
Nodes (2): clearPaymentStorage(), signOutAndClearPaymentStorage()

### Community 42 - "Community 42"
Cohesion: 1.0
Nodes (2): protectSdkUrl(), runProtectWidget()

### Community 120 - "Community 120"
Cohesion: 1.0
Nodes (2): Portal scoped access SQL, Portal access SQL tests

### Community 121 - "Community 121"
Cohesion: 1.0
Nodes (2): Portal invitation delivery SQL, Portal invitation delivery SQL tests

### Community 236 - "Community 236"
Cohesion: 1.0
Nodes (1): Staff delivery and atomic assignment SQL

### Community 237 - "Community 237"
Cohesion: 1.0
Nodes (1): Publication operation binding trigger

### Community 238 - "Community 238"
Cohesion: 1.0
Nodes (1): Invoice UI persistence and restricted operations

### Community 239 - "Community 239"
Cohesion: 1.0
Nodes (1): Client website update checklist

### Community 240 - "Community 240"
Cohesion: 1.0
Nodes (1): Draft alert data inventory

### Community 241 - "Community 241"
Cohesion: 1.0
Nodes (1): Planned parent child registration gap

### Community 242 - "Community 242"
Cohesion: 1.0
Nodes (1): Planned onboarding contacts gap

## Knowledge Gaps
- **37 isolated node(s):** `BillingConfigurationError`, `InvoiceQuoteMismatchError`, `Known limitation: archived 105-minute plan versus current 120-minute sessions`, `Parent desktop next-session card`, `Parent desktop learning overview` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 21`** (7 nodes): `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `ErrorPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (4 nodes): `layout.tsx`, `layout.tsx`, `layout.tsx`, `Layout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (4 nodes): `collectingName()`, `cssString()`, `printCss()`, `ChildRecord.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (4 nodes): `staff-today.ts`, `selectPrioritySession()`, `selectTodaySessions()`, `ukDayKey()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (3 nodes): `LearningConflictError`, `.constructor()`, `learning-errors.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (3 nodes): `PrintButton.tsx`, `PrintButton.tsx`, `PrintButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (3 nodes): `payment-storage.ts`, `clearPaymentStorage()`, `signOutAndClearPaymentStorage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (3 nodes): `protect-widget.ts`, `protectSdkUrl()`, `runProtectWidget()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 120`** (2 nodes): `Portal scoped access SQL`, `Portal access SQL tests`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 121`** (2 nodes): `Portal invitation delivery SQL`, `Portal invitation delivery SQL tests`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 236`** (1 nodes): `Staff delivery and atomic assignment SQL`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 237`** (1 nodes): `Publication operation binding trigger`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 238`** (1 nodes): `Invoice UI persistence and restricted operations`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 239`** (1 nodes): `Client website update checklist`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 240`** (1 nodes): `Draft alert data inventory`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 241`** (1 nodes): `Planned parent child registration gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 242`** (1 nodes): `Planned onboarding contacts gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `requirePortalIdentity()` connect `Community 0` to `Community 3`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 15`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Why does `getPortalIdentity()` connect `Community 9` to `Community 8`, `Community 0`, `Community 5`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 5` to `Community 1`, `Community 8`, `Community 9`, `Community 11`, `Community 19`, `Community 20`, `Community 23`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 84 inferred relationships involving `requirePortalIdentity()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`requirePortalIdentity()` has 84 INFERRED edges - model-reasoned connections that need verification._
- **Are the 85 inferred relationships involving `portalDatabase()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`portalDatabase()` has 85 INFERRED edges - model-reasoned connections that need verification._
- **Are the 27 inferred relationships involving `GET()` (e.g. with `acceptPortalInvitation()` and `revokeAcceptedMember()`) actually correct?**
  _`GET()` has 27 INFERRED edges - model-reasoned connections that need verification._
- **Are the 25 inferred relationships involving `requireActionActor()` (e.g. with `createFamily()` and `changeFounding()`) actually correct?**
  _`requireActionActor()` has 25 INFERRED edges - model-reasoned connections that need verification._