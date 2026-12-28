# Graph Report - portal-forms-admin-03653d  (2026-12-28)

## Corpus Check
- 344 files · ~235,942 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 897 nodes · 1122 edges · 36 communities detected
- Extraction: 60% EXTRACTED · 40% INFERRED · 0% AMBIGUOUS · INFERRED: 454 edges (avg confidence: 0.78)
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
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 117|Community 117]]
- [[_COMMUNITY_Community 118|Community 118]]
- [[_COMMUNITY_Community 232|Community 232]]
- [[_COMMUNITY_Community 233|Community 233]]
- [[_COMMUNITY_Community 234|Community 234]]
- [[_COMMUNITY_Community 235|Community 235]]
- [[_COMMUNITY_Community 236|Community 236]]
- [[_COMMUNITY_Community 237|Community 237]]
- [[_COMMUNITY_Community 238|Community 238]]

## God Nodes (most connected - your core abstractions)
1. `requirePortalIdentity()` - 86 edges
2. `portalDatabase()` - 86 edges
3. `GET()` - 26 edges
4. `requireActionActor()` - 25 edges
5. `requireRole()` - 20 edges
6. `trim()` - 17 edges
7. `saveDraft()` - 11 edges
8. `PORTAL-CONCEPTS: implemented design archive only` - 11 edges
9. `actor()` - 10 edges
10. `signForm()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `field()` --calls--> `GET()`  [INFERRED]
  components/portal/auth/AccountProfile.tsx → app/api/portal/events/route.ts
- `same()` --calls--> `trim()`  [INFERRED]
  lib/portal/forms/safety.ts → scripts/make-brand-assets.mjs
- `acceptPortalInvitation()` --calls--> `parseInvitationCookie()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts
- `acceptPortalInvitation()` --calls--> `acceptInvitation()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitations.ts
- `acceptPortalInvitation()` --calls--> `invitationDestination()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (68): getActiveMemberships(), requirePortalIdentity(), setCollectorIdSeen(), listAdminForms(), readAdminChildForms(), writeCollectorIdSeen(), writeFormsGate(), email() (+60 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (48): Founding inventory and aggregate view, Founding role provisioning, Founding slot seed, Launch checklist, Local adapter QA evidence, Goldleaf portal concept brief and design references, Portal completion acceptance evidence, Portal data inventory and policy draft (+40 more)

### Community 2 - "Community 2"
Cohesion: 0.08
Nodes (29): requireActionActor(), matchesActionActor(), actor(), changeFounding(), createFamily(), createSession(), registerChild(), resendInvitation() (+21 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (27): AccountProfile(), AccountProfileContent(), field(), values(), ChildRecord(), fact(), sub(), uid() (+19 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (28): checkPayment(), invoiceError(), issueSavedInvoice(), notifyParent(), optional(), prepareNotifications(), previewDraft(), required() (+20 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (22): requestChangeAction(), sendEnquiry(), parseDecimalMinorUnits(), fieldErrors(), formDataToObject(), parsePortalEvent(), consumePortalEvents(), getBoundEventToken() (+14 more)

### Community 6 - "Community 6"
Cohesion: 0.09
Nodes (27): alreadySaved(), failure(), refused(), saveDraft(), signForm(), ageFrom(), blankable(), displayAnswer() (+19 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (17): AccountIdentitySummary(), canChange(), formatDate(), formStatus(), isSignedName(), trim(), back(), go() (+9 more)

### Community 8 - "Community 8"
Cohesion: 0.13
Nodes (21): previewDraftAction(), publishDraftAction(), saveDraftAction(), saveNoteAction(), updateSessionAction(), LearningConflictError, translateLearningError(), listParentLatestLearning() (+13 more)

### Community 9 - "Community 9"
Cohesion: 0.16
Nodes (15): markAdminMessages(), markForRole(), markParentMessages(), markStaffMessages(), resolveRequestAction(), sendAdminMessage(), sendForRole(), sendParentMessage() (+7 more)

### Community 10 - "Community 10"
Cohesion: 0.19
Nodes (15): InvoiceContextChangedError, translateInvoiceError(), assertInvoiceFingerprint(), invoiceFingerprint(), BillingConfigurationError, calculateInvoiceTotals(), InvoiceQuoteMismatchError, quoteDraftLines() (+7 more)

### Community 11 - "Community 11"
Cohesion: 0.14
Nodes (8): authDestination(), getPortalIdentity(), getPortalSession(), AccountContent(), PortalLanding(), SignInContent(), portalSessionState(), verifiedIdentity()

### Community 12 - "Community 12"
Cohesion: 0.15
Nodes (7): supportedAuthFactors(), SignInForm(), SignUpForm(), SsoCallback(), useProtectGate(), useSignInFlow(), useSignUpFlow()

### Community 13 - "Community 13"
Cohesion: 0.19
Nodes (9): deliverClaim(), answersOf(), errorsOf(), field(), fieldsOf(), submit(), createPayload(), retryAt() (+1 more)

### Community 14 - "Community 14"
Cohesion: 0.17
Nodes (5): quantityLabel(), tierLabel(), pounds(), quantityLabel(), invoiceDate()

### Community 15 - "Community 15"
Cohesion: 0.22
Nodes (3): render(), mountSeedling(), shadowTexture()

### Community 16 - "Community 16"
Cohesion: 0.32
Nodes (5): openPortalEventStream(), openEventStream(), configurePortalTransport(), localPortalTransport(), validDatabase()

### Community 17 - "Community 17"
Cohesion: 0.38
Nodes (5): acceptPortalInvitation(), exchangeInvitation(), encodeInvitationCookie(), invitationDestination(), parseInvitationCookie()

### Community 18 - "Community 18"
Cohesion: 0.29
Nodes (1): ErrorPage()

### Community 19 - "Community 19"
Cohesion: 0.38
Nodes (4): Home(), faqSchema(), organisationSchema(), url()

### Community 21 - "Community 21"
Cohesion: 0.47
Nodes (4): quoteInvoice(), monthly(), roundTo5(), weekly()

### Community 24 - "Community 24"
Cohesion: 0.5
Nodes (1): Layout()

### Community 26 - "Community 26"
Cohesion: 0.67
Nodes (2): selectTodaySessions(), ukDayKey()

### Community 27 - "Community 27"
Cohesion: 0.83
Nodes (4): Portal scoped event notifications, Role-fenced portal invalidation, Role-scoped messaging views, Family messaging database foundation

### Community 32 - "Community 32"
Cohesion: 0.67
Nodes (1): PrintButton()

### Community 35 - "Community 35"
Cohesion: 1.0
Nodes (2): clearPaymentStorage(), signOutAndClearPaymentStorage()

### Community 36 - "Community 36"
Cohesion: 1.0
Nodes (2): protectSdkUrl(), runProtectWidget()

### Community 117 - "Community 117"
Cohesion: 1.0
Nodes (2): Portal scoped access SQL, Portal access SQL tests

### Community 118 - "Community 118"
Cohesion: 1.0
Nodes (2): Portal invitation delivery SQL, Portal invitation delivery SQL tests

### Community 232 - "Community 232"
Cohesion: 1.0
Nodes (1): Staff delivery and atomic assignment SQL

### Community 233 - "Community 233"
Cohesion: 1.0
Nodes (1): Publication operation binding trigger

### Community 234 - "Community 234"
Cohesion: 1.0
Nodes (1): Invoice UI persistence and restricted operations

### Community 235 - "Community 235"
Cohesion: 1.0
Nodes (1): Client website update checklist

### Community 236 - "Community 236"
Cohesion: 1.0
Nodes (1): Draft alert data inventory

### Community 237 - "Community 237"
Cohesion: 1.0
Nodes (1): Planned parent child registration gap

### Community 238 - "Community 238"
Cohesion: 1.0
Nodes (1): Planned onboarding contacts gap

## Knowledge Gaps
- **37 isolated node(s):** `BillingConfigurationError`, `InvoiceQuoteMismatchError`, `Known limitation: archived 105-minute plan versus current 120-minute sessions`, `Parent desktop next-session card`, `Parent desktop learning overview` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 18`** (7 nodes): `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `ErrorPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (4 nodes): `layout.tsx`, `layout.tsx`, `layout.tsx`, `Layout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (4 nodes): `staff-today.ts`, `selectPrioritySession()`, `selectTodaySessions()`, `ukDayKey()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (3 nodes): `PrintButton.tsx`, `PrintButton.tsx`, `PrintButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (3 nodes): `payment-storage.ts`, `clearPaymentStorage()`, `signOutAndClearPaymentStorage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 36`** (3 nodes): `protect-widget.ts`, `protectSdkUrl()`, `runProtectWidget()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 117`** (2 nodes): `Portal scoped access SQL`, `Portal access SQL tests`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 118`** (2 nodes): `Portal invitation delivery SQL`, `Portal invitation delivery SQL tests`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 232`** (1 nodes): `Staff delivery and atomic assignment SQL`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 233`** (1 nodes): `Publication operation binding trigger`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 234`** (1 nodes): `Invoice UI persistence and restricted operations`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 235`** (1 nodes): `Client website update checklist`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 236`** (1 nodes): `Draft alert data inventory`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 237`** (1 nodes): `Planned parent child registration gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 238`** (1 nodes): `Planned onboarding contacts gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `requirePortalIdentity()` connect `Community 0` to `Community 2`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Why does `getPortalIdentity()` connect `Community 11` to `Community 0`, `Community 2`, `Community 4`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 2` to `Community 3`, `Community 4`, `Community 11`, `Community 16`, `Community 17`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 84 inferred relationships involving `requirePortalIdentity()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`requirePortalIdentity()` has 84 INFERRED edges - model-reasoned connections that need verification._
- **Are the 85 inferred relationships involving `portalDatabase()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`portalDatabase()` has 85 INFERRED edges - model-reasoned connections that need verification._
- **Are the 25 inferred relationships involving `GET()` (e.g. with `acceptPortalInvitation()` and `revokeAcceptedMember()`) actually correct?**
  _`GET()` has 25 INFERRED edges - model-reasoned connections that need verification._
- **Are the 24 inferred relationships involving `requireActionActor()` (e.g. with `createFamily()` and `changeFounding()`) actually correct?**
  _`requireActionActor()` has 24 INFERRED edges - model-reasoned connections that need verification._