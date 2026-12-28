# Graph Report - portal-forms-admin-03653d  (2026-12-28)

## Corpus Check
- 348 files · ~244,288 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 937 nodes · 1184 edges · 41 communities detected
- Extraction: 61% EXTRACTED · 39% INFERRED · 0% AMBIGUOUS · INFERRED: 467 edges (avg confidence: 0.78)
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
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 121|Community 121]]
- [[_COMMUNITY_Community 122|Community 122]]
- [[_COMMUNITY_Community 237|Community 237]]
- [[_COMMUNITY_Community 238|Community 238]]
- [[_COMMUNITY_Community 239|Community 239]]
- [[_COMMUNITY_Community 240|Community 240]]
- [[_COMMUNITY_Community 241|Community 241]]
- [[_COMMUNITY_Community 242|Community 242]]
- [[_COMMUNITY_Community 243|Community 243]]

## God Nodes (most connected - your core abstractions)
1. `requirePortalIdentity()` - 86 edges
2. `portalDatabase()` - 86 edges
3. `GET()` - 28 edges
4. `requireActionActor()` - 26 edges
5. `requireRole()` - 20 edges
6. `trim()` - 18 edges
7. `saveDraft()` - 13 edges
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
- `acceptPortalInvitation()` --calls--> `acceptInvitation()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitations.ts
- `acceptPortalInvitation()` --calls--> `invitationDestination()`  [INFERRED]
  app/(portal)/invite/actions.ts → lib/portal/invitation-cookie.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (90): getActiveMemberships(), requirePortalIdentity(), checkPayment(), saveExternalPayment(), listAdminForms(), readAdminChildForms(), writeCollectorIdSeen(), writeFormsGate() (+82 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (33): markAdminMessages(), markForRole(), markParentMessages(), markStaffMessages(), requestChangeAction(), resolveRequestAction(), sendAdminMessage(), sendEnquiry() (+25 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (54): Founding inventory and aggregate view, Founding role provisioning, Founding slot seed, BillingConfigurationError, InvoiceQuoteMismatchError, quoteDraftLines(), validateBillingCadence(), validateIssuanceSettings() (+46 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (27): values(), fact(), line(), sub(), uid(), Signed(), isBlankRow(), allergyLine() (+19 more)

### Community 4 - "Community 4"
Cohesion: 0.11
Nodes (32): requireActionActor(), matchesActionActor(), actor(), changeFounding(), createFamily(), createSession(), previewDraftAction(), publishDraftAction() (+24 more)

### Community 5 - "Community 5"
Cohesion: 0.09
Nodes (30): alreadySaved(), failure(), isParent(), refused(), refusedWrite(), saveDraft(), signForm(), email() (+22 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (14): childRows(), named(), pick(), FormsCard(), displayRows(), formsDueLine(), formStatus(), nextAction() (+6 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (21): invoiceError(), issueSavedInvoice(), notifyParent(), optional(), prepareNotifications(), previewDraft(), required(), resumePayment() (+13 more)

### Community 8 - "Community 8"
Cohesion: 0.08
Nodes (14): AccountIdentitySummary(), parseDecimalMinorUnits(), parsePortalEvent(), consumePortalEvents(), isSignedName(), trim(), PaymentForm(), collectingName() (+6 more)

### Community 9 - "Community 9"
Cohesion: 0.13
Nodes (8): revokeAcceptedMember(), membershipRemovalKey(), removeScopedMembership(), form(), revoke(), onboardingScopeKey(), AdminHome(), onboardingScopeKey()

### Community 10 - "Community 10"
Cohesion: 0.14
Nodes (8): authDestination(), getPortalIdentity(), getPortalSession(), AccountContent(), PortalLanding(), SignInContent(), portalSessionState(), verifiedIdentity()

### Community 11 - "Community 11"
Cohesion: 0.15
Nodes (7): supportedAuthFactors(), SignInForm(), SignUpForm(), SsoCallback(), useProtectGate(), useSignInFlow(), useSignUpFlow()

### Community 12 - "Community 12"
Cohesion: 0.19
Nodes (9): deliverClaim(), answersOf(), errorsOf(), field(), fieldsOf(), submit(), createPayload(), retryAt() (+1 more)

### Community 13 - "Community 13"
Cohesion: 0.17
Nodes (5): quantityLabel(), tierLabel(), pounds(), quantityLabel(), invoiceDate()

### Community 14 - "Community 14"
Cohesion: 0.22
Nodes (3): render(), mountSeedling(), shadowTexture()

### Community 15 - "Community 15"
Cohesion: 0.29
Nodes (5): AccountProfile(), AccountProfileContent(), field(), useAccountProfile(), useAccountVerification()

### Community 16 - "Community 16"
Cohesion: 0.32
Nodes (5): openPortalEventStream(), openEventStream(), configurePortalTransport(), localPortalTransport(), validDatabase()

### Community 17 - "Community 17"
Cohesion: 0.29
Nodes (1): ErrorPage()

### Community 18 - "Community 18"
Cohesion: 0.38
Nodes (4): Home(), faqSchema(), organisationSchema(), url()

### Community 19 - "Community 19"
Cohesion: 0.38
Nodes (5): acceptPortalInvitation(), exchangeInvitation(), encodeInvitationCookie(), invitationDestination(), parseInvitationCookie()

### Community 20 - "Community 20"
Cohesion: 0.4
Nodes (2): changed(), updateLine()

### Community 22 - "Community 22"
Cohesion: 0.47
Nodes (4): quoteInvoice(), monthly(), roundTo5(), weekly()

### Community 25 - "Community 25"
Cohesion: 0.5
Nodes (1): Layout()

### Community 26 - "Community 26"
Cohesion: 0.67
Nodes (2): cssString(), printCss()

### Community 28 - "Community 28"
Cohesion: 0.67
Nodes (2): selectTodaySessions(), ukDayKey()

### Community 29 - "Community 29"
Cohesion: 0.83
Nodes (4): Portal scoped event notifications, Role-fenced portal invalidation, Role-scoped messaging views, Family messaging database foundation

### Community 34 - "Community 34"
Cohesion: 0.67
Nodes (1): PrintButton()

### Community 37 - "Community 37"
Cohesion: 1.0
Nodes (2): clearPaymentStorage(), signOutAndClearPaymentStorage()

### Community 38 - "Community 38"
Cohesion: 1.0
Nodes (2): listStaffProfiles(), membershipProfiles()

### Community 39 - "Community 39"
Cohesion: 1.0
Nodes (2): protectSdkUrl(), runProtectWidget()

### Community 41 - "Community 41"
Cohesion: 0.67
Nodes (1): LearningConflictError

### Community 42 - "Community 42"
Cohesion: 0.67
Nodes (1): InvoiceContextChangedError

### Community 121 - "Community 121"
Cohesion: 1.0
Nodes (2): Portal scoped access SQL, Portal access SQL tests

### Community 122 - "Community 122"
Cohesion: 1.0
Nodes (2): Portal invitation delivery SQL, Portal invitation delivery SQL tests

### Community 237 - "Community 237"
Cohesion: 1.0
Nodes (1): Staff delivery and atomic assignment SQL

### Community 238 - "Community 238"
Cohesion: 1.0
Nodes (1): Publication operation binding trigger

### Community 239 - "Community 239"
Cohesion: 1.0
Nodes (1): Invoice UI persistence and restricted operations

### Community 240 - "Community 240"
Cohesion: 1.0
Nodes (1): Client website update checklist

### Community 241 - "Community 241"
Cohesion: 1.0
Nodes (1): Draft alert data inventory

### Community 242 - "Community 242"
Cohesion: 1.0
Nodes (1): Planned parent child registration gap

### Community 243 - "Community 243"
Cohesion: 1.0
Nodes (1): Planned onboarding contacts gap

## Knowledge Gaps
- **37 isolated node(s):** `BillingConfigurationError`, `InvoiceQuoteMismatchError`, `Known limitation: archived 105-minute plan versus current 120-minute sessions`, `Parent desktop next-session card`, `Parent desktop learning overview` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 17`** (7 nodes): `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `ErrorPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (6 nodes): `DraftComposer.tsx`, `changed()`, `input()`, `preview()`, `save()`, `updateLine()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (4 nodes): `layout.tsx`, `layout.tsx`, `layout.tsx`, `Layout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (4 nodes): `collectingName()`, `cssString()`, `printCss()`, `ChildRecord.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (4 nodes): `staff-today.ts`, `selectPrioritySession()`, `selectTodaySessions()`, `ukDayKey()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 34`** (3 nodes): `PrintButton.tsx`, `PrintButton.tsx`, `PrintButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 37`** (3 nodes): `payment-storage.ts`, `clearPaymentStorage()`, `signOutAndClearPaymentStorage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (3 nodes): `staff-profiles.ts`, `listStaffProfiles()`, `membershipProfiles()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (3 nodes): `protect-widget.ts`, `protectSdkUrl()`, `runProtectWidget()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (3 nodes): `LearningConflictError`, `.constructor()`, `learning-errors.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (3 nodes): `InvoiceContextChangedError`, `.constructor()`, `invoice-errors.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 121`** (2 nodes): `Portal scoped access SQL`, `Portal access SQL tests`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 122`** (2 nodes): `Portal invitation delivery SQL`, `Portal invitation delivery SQL tests`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 237`** (1 nodes): `Staff delivery and atomic assignment SQL`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 238`** (1 nodes): `Publication operation binding trigger`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 239`** (1 nodes): `Invoice UI persistence and restricted operations`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 240`** (1 nodes): `Client website update checklist`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 241`** (1 nodes): `Draft alert data inventory`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 242`** (1 nodes): `Planned parent child registration gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 243`** (1 nodes): `Planned onboarding contacts gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `requirePortalIdentity()` connect `Community 0` to `Community 10`, `Community 5`, `Community 7`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Why does `getPortalIdentity()` connect `Community 10` to `Community 0`, `Community 4`, `Community 7`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 4` to `Community 3`, `Community 7`, `Community 9`, `Community 10`, `Community 15`, `Community 16`, `Community 19`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 84 inferred relationships involving `requirePortalIdentity()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`requirePortalIdentity()` has 84 INFERRED edges - model-reasoned connections that need verification._
- **Are the 85 inferred relationships involving `portalDatabase()` (e.g. with `readBillingSettings()` and `saveBillingSettings()`) actually correct?**
  _`portalDatabase()` has 85 INFERRED edges - model-reasoned connections that need verification._
- **Are the 27 inferred relationships involving `GET()` (e.g. with `acceptPortalInvitation()` and `revokeAcceptedMember()`) actually correct?**
  _`GET()` has 27 INFERRED edges - model-reasoned connections that need verification._
- **Are the 25 inferred relationships involving `requireActionActor()` (e.g. with `createFamily()` and `changeFounding()`) actually correct?**
  _`requireActionActor()` has 25 INFERRED edges - model-reasoned connections that need verification._