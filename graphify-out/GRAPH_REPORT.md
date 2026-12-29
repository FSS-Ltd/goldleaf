# Graph Report - .  (2026-12-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 985 nodes · 1242 edges · 38 communities detected
- Extraction: 62% EXTRACTED · 38% INFERRED · 0% AMBIGUOUS · INFERRED: 472 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 117|Community 117]]
- [[_COMMUNITY_Community 234|Community 234]]
- [[_COMMUNITY_Community 235|Community 235]]
- [[_COMMUNITY_Community 236|Community 236]]
- [[_COMMUNITY_Community 237|Community 237]]
- [[_COMMUNITY_Community 238|Community 238]]

## God Nodes (most connected - your core abstractions)
1. `requirePortalIdentity()` - 86 edges
2. `portalDatabase()` - 86 edges
3. `GET()` - 28 edges
4. `requireActionActor()` - 24 edges
5. `requireRole()` - 20 edges
6. `trim()` - 18 edges
7. `saveDraft()` - 12 edges
8. `signForm()` - 12 edges
9. `PORTAL-CONCEPTS: implemented design archive only` - 11 edges
10. `actor()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `signForm()` --calls--> `signatureConfirmation()`  [INFERRED]
  app/(portal)/(provider)/parent/forms/actions.ts → lib/portal/forms/definition.ts
- `SessionDetail()` --calls--> `formatUkSession()`  [INFERRED]
  app/(portal)/(provider)/parent/sessions/[id]/page.tsx → lib/portal/uk-time.ts
- `GET()` --calls--> `field()`  [INFERRED]
  app/api/portal/events/route.ts → components/portal/auth/AccountProfile.tsx
- `AccountContent()` --calls--> `getPortalSession()`  [INFERRED]
  app/(portal)/(provider)/account/page.tsx → lib/portal/identity.ts
- `changeFounding()` --calls--> `setFamilyFounding()`  [INFERRED]
  app/(portal)/(provider)/admin/actions.ts → lib/portal/families.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (85): getActiveMemberships(), requirePortalIdentity(), saveExternalPayment(), setCollectorIdSeen(), listAdminForms(), readAdminChildForms(), writeCollectorIdSeen(), writeFormsGate() (+77 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (35): AccountIdentitySummary(), values(), fact(), line(), sub(), uid(), Signed(), isBlankRow() (+27 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (48): Founding inventory and aggregate view, Founding role provisioning, Founding slot seed, Launch checklist, Local adapter QA evidence, Goldleaf portal concept brief and design references, Portal completion acceptance evidence, Portal data inventory and policy draft (+40 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (15): close(), closeOpenDialog(), openPortalEventStream(), openEventStream(), BOOKS: Goldleaf Readers page, FREE-RESOURCES: Instagram link, five books and rhymes from the first unit, HOME-EDUCATION: Explorers and Curriculum pages; `/home-education` redirects to Explorers, SITE-NAV: Grouped menu, desktop from the `lg` breakpoint and mobile below it (+7 more)

### Community 4 - "Community 4"
Cohesion: 0.09
Nodes (30): requireActionActor(), matchesActionActor(), actor(), changeFounding(), createFamily(), createSession(), registerChild(), resendInvitation() (+22 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (20): requestChangeAction(), parseDecimalMinorUnits(), hasAgreed(), signatureConfirmation(), parsePortalEvent(), consumePortalEvents(), getBoundEventToken(), current() (+12 more)

### Community 6 - "Community 6"
Cohesion: 0.09
Nodes (31): alreadySaved(), failure(), isParent(), refused(), refusedWrite(), saveDraft(), signForm(), email() (+23 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (24): checkPayment(), invoiceError(), issueSavedInvoice(), notifyParent(), optional(), prepareNotifications(), previewDraft(), required() (+16 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (14): childRows(), named(), pick(), FormsCard(), displayRows(), formsDueLine(), formStatus(), nextAction() (+6 more)

### Community 9 - "Community 9"
Cohesion: 0.08
Nodes (12): authDestination(), send(), getPortalIdentity(), getPortalSession(), sendInvoiceMail(), deliverInvoiceNotification(), acknowledgeMessage(), AccountContent() (+4 more)

### Community 10 - "Community 10"
Cohesion: 0.15
Nodes (16): markAdminMessages(), markForRole(), markParentMessages(), markStaffMessages(), resolveRequestAction(), sendAdminMessage(), sendForRole(), sendParentMessage() (+8 more)

### Community 11 - "Community 11"
Cohesion: 0.18
Nodes (11): sendEnquiry(), count(), enquiryMail(), fieldErrors(), formDataToObject(), parseEnquiry(), errorsFor(), keys() (+3 more)

### Community 12 - "Community 12"
Cohesion: 0.28
Nodes (12): previewDraftAction(), publishDraftAction(), saveDraftAction(), saveNoteAction(), updateSessionAction(), message(), previewDraftFor(), publishDraftFor() (+4 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (7): supportedAuthFactors(), SignInForm(), SignUpForm(), SsoCallback(), useProtectGate(), useSignInFlow(), useSignUpFlow()

### Community 14 - "Community 14"
Cohesion: 0.19
Nodes (9): deliverClaim(), answersOf(), errorsOf(), field(), fieldsOf(), submit(), createPayload(), retryAt() (+1 more)

### Community 15 - "Community 15"
Cohesion: 0.22
Nodes (8): acceptPortalInvitation(), exchangeInvitation(), encodeInvitationCookie(), invitationDestination(), parseInvitationCookie(), acceptInvitation(), Portal scoped access SQL, Portal access SQL tests

### Community 16 - "Community 16"
Cohesion: 0.2
Nodes (6): revokeAcceptedMember(), membershipRemovalKey(), removeScopedMembership(), form(), revoke(), onboardingScopeKey()

### Community 17 - "Community 17"
Cohesion: 0.2
Nodes (5): AccountProfileContent(), field(), ResetPasswordTask(), useAccountProfile(), useAccountVerification()

### Community 18 - "Community 18"
Cohesion: 0.2
Nodes (4): tierLabel(), pounds(), quantityLabel(), invoiceDate()

### Community 19 - "Community 19"
Cohesion: 0.22
Nodes (3): render(), mountSeedling(), shadowTexture()

### Community 20 - "Community 20"
Cohesion: 0.29
Nodes (1): ErrorPage()

### Community 21 - "Community 21"
Cohesion: 0.38
Nodes (4): quoteInvoice(), monthly(), roundTo5(), weekly()

### Community 22 - "Community 22"
Cohesion: 0.4
Nodes (2): changed(), updateLine()

### Community 26 - "Community 26"
Cohesion: 0.5
Nodes (2): organisationSchema(), url()

### Community 27 - "Community 27"
Cohesion: 0.5
Nodes (1): Layout()

### Community 28 - "Community 28"
Cohesion: 0.67
Nodes (2): cssString(), printCss()

### Community 30 - "Community 30"
Cohesion: 0.67
Nodes (2): selectTodaySessions(), ukDayKey()

### Community 31 - "Community 31"
Cohesion: 0.83
Nodes (4): Portal scoped event notifications, Role-fenced portal invalidation, Role-scoped messaging views, Family messaging database foundation

### Community 36 - "Community 36"
Cohesion: 0.67
Nodes (1): PrintButton()

### Community 40 - "Community 40"
Cohesion: 0.67
Nodes (1): InvoiceContextChangedError

### Community 42 - "Community 42"
Cohesion: 1.0
Nodes (2): clearPaymentStorage(), signOutAndClearPaymentStorage()

### Community 43 - "Community 43"
Cohesion: 1.0
Nodes (2): protectSdkUrl(), runProtectWidget()

### Community 117 - "Community 117"
Cohesion: 1.0
Nodes (1): Client website update checklist

### Community 234 - "Community 234"
Cohesion: 1.0
Nodes (1): Staff delivery and atomic assignment SQL

### Community 235 - "Community 235"
Cohesion: 1.0
Nodes (1): Publication operation binding trigger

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
- **36 isolated node(s):** `BillingConfigurationError`, `InvoiceQuoteMismatchError`, `Known limitation: archived 105-minute plan versus current 120-minute sessions`, `Parent desktop next-session card`, `Parent desktop learning overview` (+31 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 20`** (7 nodes): `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `error.tsx`, `ErrorPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (6 nodes): `DraftComposer.tsx`, `changed()`, `input()`, `preview()`, `save()`, `updateLine()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (5 nodes): `schema-org.ts`, `breadcrumbSchema()`, `faqSchema()`, `organisationSchema()`, `url()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (4 nodes): `layout.tsx`, `layout.tsx`, `layout.tsx`, `Layout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (4 nodes): `collectingName()`, `cssString()`, `printCss()`, `ChildRecord.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (4 nodes): `staff-today.ts`, `selectPrioritySession()`, `selectTodaySessions()`, `ukDayKey()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 36`** (3 nodes): `PrintButton.tsx`, `PrintButton.tsx`, `PrintButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 40`** (3 nodes): `InvoiceContextChangedError`, `.constructor()`, `invoice-errors.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (3 nodes): `payment-storage.ts`, `clearPaymentStorage()`, `signOutAndClearPaymentStorage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 43`** (3 nodes): `protect-widget.ts`, `protectSdkUrl()`, `runProtectWidget()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 117`** (2 nodes): `Client website update checklist`, `session.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 234`** (1 nodes): `Staff delivery and atomic assignment SQL`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 235`** (1 nodes): `Publication operation binding trigger`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 236`** (1 nodes): `Draft alert data inventory`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 237`** (1 nodes): `Planned parent child registration gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 238`** (1 nodes): `Planned onboarding contacts gap`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GET()` connect `Community 4` to `Community 1`, `Community 3`, `Community 7`, `Community 9`, `Community 15`, `Community 16`, `Community 17`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Why does `requirePortalIdentity()` connect `Community 0` to `Community 4`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 15`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `getPortalIdentity()` connect `Community 9` to `Community 0`, `Community 4`, `Community 7`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 84 inferred relationships involving `requirePortalIdentity()` (e.g. with `getPortalIdentity()` and `readBillingSettings()`) actually correct?**
  _`requirePortalIdentity()` has 84 INFERRED edges - model-reasoned connections that need verification._
- **Are the 85 inferred relationships involving `portalDatabase()` (e.g. with `getActiveMemberships()` and `readBillingSettings()`) actually correct?**
  _`portalDatabase()` has 85 INFERRED edges - model-reasoned connections that need verification._
- **Are the 27 inferred relationships involving `GET()` (e.g. with `actor()` and `values()`) actually correct?**
  _`GET()` has 27 INFERRED edges - model-reasoned connections that need verification._
- **Are the 23 inferred relationships involving `requireActionActor()` (e.g. with `createFamily()` and `changeFounding()`) actually correct?**
  _`requireActionActor()` has 23 INFERRED edges - model-reasoned connections that need verification._