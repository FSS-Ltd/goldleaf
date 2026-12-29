# Family forms: design

Status: in build. Source of the questions: the client's `Goldleaf-Family-Forms.pdf` (six forms), supplied 28 December 2026.
This replaces Tasks 1 to 5 of `docs/superpowers/plans/2026-11-16-parent-workflow.md`. Tasks 6 to 8 of that plan still apply and build on this.

## Problem

Goldleaf collects six paper forms per child: registration, emergency contacts and collection, health, All About Me, photo consent and the optional Faith Moment. Parents need to fill in and sign them in the portal. Admin needs to see who has returned what, and to find the facts that keep a child safe without reading six forms.

## Success criteria

1. A parent can complete, save, sign and submit every form on a 375px phone without losing work after an error.
2. A signed form keeps the answers, the exact wording shown, who signed, the typed name and the server time. It cannot be edited or deleted by the application.
3. Admin sees every child's status on one page, and on a child's page sees allergies, contact restrictions and authorised collectors first.
4. No parent can read another family's data, or another parent's answers in the same family.
5. Nothing can be saved or signed until an admin opens the forms.

## Decisions

Everything here is the lead's call unless marked "client".

| Decision | Why |
|---|---|
| The questions and consent wording come from the PDF (client) | The client's document is the source of truth |
| Collect date of birth, GP and health details (client) | The November plan said not to collect these until justified. The client's forms now ask for them. The gate below keeps collection off until the notice covers it |
| Forms are closed by default. Opening them needs a privacy notice link and a terms link | The approved public notice covers enquiries only and says we do not ask for a child's name. No terms document exists in the repository, and Form 1 asks parents to agree to one. A parent cannot agree to a document they cannot open |
| One parent signs. No second signature | Each paper form has one signature block |
| Form 1 needs an extra tick: "I have parental responsibility for this child" | The paper signature line says so |
| A parent sees only their own answers. For the other parent's submission they see that it was returned, and when | Form 1 can hold a contact restriction that names the other parent |
| Admin safety facts combine the latest submission from **each** signer | Otherwise one parent could hide a restriction or allergy by submitting a newer form without it |
| "Not returned" is always shown as such, never as "no allergies" | Missing information must not read as safe |
| Changes are new signed versions. Old versions stay readable by admin | Evidence of what was agreed, and when |
| Photo and Faith Moment choices can be changed even when forms are closed, if one was already signed | Withdrawal has to work at any time |
| Child's name comes from the portal record. Age is worked out from date of birth. Name and date of birth are not asked again on forms 2 to 6 | Same facts, typed once |
| Photo ID ticks belong to one submission, so a new collection list starts unticked | A changed list needs checking again |
| Collection password is stored readable, admin only, hidden until revealed | The person at the door has to compare it |
| A typed name plus a tick is recorded as a signature. We make no claim about advanced or qualified e-signatures | Matches what the paper form does |
| Health starts with an agreement step, and nothing on it is saved before it is ticked. On All About Me only the additional needs question waits for a tick | Health details need explicit consent, and answers save as the parent types, so a tick at the end would come too late. All About Me is mostly not health information, so a compulsory tick there would not be a free choice |
| Form 1 asks for the monthly fee and for a tick to start on the chosen date | An agreement made online has a 14-day right to cancel, and sessions before then need the parent's express request |
| The families' privacy notice is part of `/privacy`, and the Terms are at `/terms` | The paper forms already print `goldleaf.education/privacy` |
| A missed session: another session or a credit if Goldleaf cancels, no credit for holiday closures announced in advance (at least a month, lead) or when the child is away (user, 28 December 2026) | The client's overview left this open |
| One month's written notice from either side to end a place or change a fee (user, 28 December 2026) | Fees are monthly in advance |
| Keep registration forms 6 years and the other forms 1 year after a child leaves (user, 28 December 2026). Learning, attendance and message records follow the 1 year rule, and invoices the 6 year rule (lead) | The agreement on fees may be needed later. Health and faith details should go sooner |
| Parents cannot add children (reversed on 29 December 2026, see `2026-12-29-parent-add-child.md`) | Admin already does this. Fewer ways to create wrong records |

Not in this release: sibling prefill, reminder emails, file uploads, a staff view (plan Task 6), an admin form editor.

## Dev-team review

Product, architecture, development and QA reviewed the proposal separately. All four raised the same blocking point in different words: health data must not open without an approved notice, and isolation has to be proved in SQL because CI cannot sign in through Clerk. Tension: Product wanted paper kept as a fallback for 1 January, and Architecture wanted the schema shipped and applied before the app. Both are adopted. Paper remains valid, and the app treats a missing schema as "closed".

## Architecture

`lib/portal/forms/definition.ts` holds the six forms as typed data. It drives the parent form, server validation, the admin view and print. Each form has a version string. The server, never the browser, supplies the wording saved with a signature.

Field kinds: `text`, `longtext`, `date`, `tel`, `email`, `choice`, `choices`, `yesno`, `tick`, `rows`. A field may carry `showIf: { field, equals }`. Hidden answers are dropped on the server.

Drafts validate loosely (types and lengths). Submission validates strictly (required answers).

### Data model, migration `0024_family_forms.sql`

- `portal.form_settings`: one row. `open`, `privacy_url`, `terms_url`, `updated_at`, `updated_by`. A check requires both links when open.
- `portal.form_drafts`: key `(child_id, form, membership_id)`. `family_id`, `membership_generation`, `answers`, `revision`, `updated_at`. Deleted when that parent submits or loses access.
- `portal.form_submissions`: `id`, `child_id`, `family_id`, `form`, `version` (unique per child and form), `membership_id`, `membership_generation`, `child_name`, `definition`, `answers`, `privacy_url` and `terms_url` in force at signing, `signed_name` (null for All About Me only), `request_id`, `submitted_at`. A trigger refuses UPDATE and DELETE.
- `portal.form_id_checks`: key `(submission_id, collector_index)`. `seen_by`, `seen_at`.
- `portal.form_access_log`: `membership_id`, `child_id`, `action`, `at`, plus the submission and collector for ID ticks and the two links for opening or closing. Written on every admin read of a child's answers and on every settings or ID change. No answers are logged.

Form keys: `registration`, `collection`, `health`, `about`, `photos`, `faith`. Answers and definitions are JSON objects capped at 64KB each.

### Functions

| Function | Caller | Behaviour |
|---|---|---|
| `forms_gate(subject)` | any active member | `open`, `privacy_url`, `terms_url` |
| `set_forms_gate(subject, open, privacy, terms)` | admin | https links only, logged |
| `list_parent_forms(subject)` | parent | One row per own child and form: draft time, own submitted time, family submitted time |
| `read_parent_form(subject, child, form)` | parent of the child | Own draft and revision, own latest submission |
| `save_form_draft(subject, child, form, answers, expected_revision)` | parent of the child | Returns the new revision. `40001` if stale. Revisions run on across signatures, so a page opened before signing cannot overwrite it |
| `submit_form(subject, child, form, definition, answers, signed_name, expected_revision, request_id)` | parent of the child | Locks the child, assigns the next version, deletes the draft, notifies. Repeating a request ID returns the first result only for the same signer, child, form, answers and name |
| `list_admin_forms(subject)` | admin | One row per child and form: latest version, time, whether a draft exists |
| `read_admin_child_forms(subject, child)` | admin | Every submission, newest first, with ID checks. Logged |
| `set_collector_id_seen(subject, submission, index, seen)` | admin | Collection form only, index must exist, logged |

All follow the existing pattern: `SECURITY DEFINER`, pinned `search_path`, subject from the verified Clerk session, `42501`/`22023`/`40001` errors, `REVOKE ALL FROM PUBLIC`, explicit runtime grants documented in `db/README.md`. Live refresh reuses the existing `child` event, which carries an ID only.

### Screens

- Parent: a forms card on the home page, `/parent/forms`, `/parent/forms/[childId]/[form]`.
- Admin: `/admin/forms` (status and the open/close control), `/admin/forms/[childId]` (safety facts, then each form, history, print).

## Failure modes

| Failure | Result |
|---|---|
| Migration not applied | Gate reads as closed. No link on the parent home page. Other pages unaffected |
| Two tabs, stale draft | Save refused, typed values kept, parent told to reload |
| Old tab after signing | Save and sign refused, parent told the form was already signed |
| Save landed but its reply was lost | The same save is sent again and recognised, then newer answers follow |
| Lost response after signing | Same request ID returns the first result |
| Access removed while typing | Save and submit refused |
| Validation error | Every typed value returned, first error focused |

## Security and privacy

Health and faith answers are special category data. Answers never appear in URLs, logs, events, email or analytics. Admin reads are logged. The runtime role gets no table access.

Known limit: once forms are closed, only the parent who signed a photo or Faith Moment choice can change it online. Anyone else withdraws in writing, or admin reopens the forms.

Open for the client before opening the forms: approve the families' part of `/privacy` and the Terms at `/terms`, and supply the company's address and number for the Terms (`content/site.ts#legal`). Erasing a signed form stays a manual database-owner operation. The first 1 year deletions fall due a year after the first child leaves.

## Rollout

1. Merge the schema and its tests. This does not change any database.
2. Done on 28 December 2026, with the user's approval: 0021 to production, then 0024 and its grants to development and production. Restore points: snapshot `before-0021-2026-12-28` and branch `backup-before-0024-2026-12-28`.
3. Merge the parent and admin screens. They stay closed.
4. Publish the notice and Terms.
5. An admin opens the forms at `/admin/forms`. Both links are already filled in.

Rollback: close the forms, or redeploy the previous application. The tables stay.

## Pull requests

1. Schema, SQL tests, CI, this document.
2. Form definitions, validation and parent screens.
3. Admin screens and print.

## Success measures

Every enrolled child has the five required forms returned, and no parent asks for paper because the portal lost their work.
