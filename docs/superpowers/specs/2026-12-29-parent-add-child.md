# Parents add and rename their own child

29 December 2026. Extends `2026-12-28-family-forms.md`. Renaming was added on 30 December 2026 at the user's request, merged from a second branch that had built the same feature.

## Problem

Forms opened to parents on 29 December 2026 and nobody can fill one in. Forms are listed per child, and the live portal has families and parents but no children. Two things make it worse:

- `/parent/forms` tells the parent that Goldleaf needs to add their child. There is nothing they can do.
- The home page card is hidden when there is no child. On a phone that card is the only route to forms, so a phone user cannot reach the page at all.

The client asked on 29 December 2026 for the forms to be easier for parents to get to.

## Decision

A parent can add their own child from the forms page while forms are open, then goes straight to that child's six forms. This reverses the line "Parents cannot add children" in the family forms design. That line was the lead's call, made to avoid wrong records. The guards below keep that risk small. Admin can still register children as before.

Rejected: a warning to admin only (parents still wait), and creating a child when the invitation is sent (admin still types every name, and existing families stay stuck).

## Data

Migration `0026_parent_add_child.sql`. One new table, `portal.child_name_changes`. `0025` belongs to the staff session care branch, and neither depends on the other.

`portal.add_own_child(p_subject text, p_family uuid, p_name text) RETURNS uuid`, SECURITY DEFINER, fixed search path, revoked from PUBLIC.

1. The subject must hold an active parent membership in that family. Anything else raises 42501, including admin and staff. This is checked before any lock, so an outsider never waits on a family row, and again under the lock.
2. Forms must be open, else 55000. This route exists only to reach the forms.
3. The name is 1 to 120 characters after trimming, else 22023. The application also requires at least one letter in any script; SQL does not, because that test depends on the database locale.
4. The family row is locked before the membership row, as removal does, so two parents adding at once run one after the other.
5. If the family already has a child with that name, ignoring case and repeated spaces, the existing id is returned. A double press, or both parents adding the same child, makes one record.
6. A family can hold at most 10 children by this route, else 54000.
7. The row records the parent's membership in `created_by`, which is the audit trail, and sends the same `portal_changes` notice as `portal.create_child`.

### Renaming

`portal.rename_child(text,uuid,text)` was admin only and had no screen. It now also accepts an active parent of the child's family. Its signature is the same, so its existing runtime grant still applies.

1. Anyone else is refused with 42501, and so is a parent who sends an unknown child, so a refusal does not say whether the child exists. Locks follow the order used for adding.
2. It works while forms are closed: correcting a name collects nothing new.
3. A parent cannot give two children in the family the same name, compared as in rule 5: 23505. An admin can.
4. Every change keeps the old name, the new name, who and when in `portal.child_name_changes`. A child's name sits above health and collection facts, so a change has to be traceable. Forms already signed keep the name used at signing. No screen shows the history, and the runtime cannot read it.

Runtime grant: `GRANT EXECUTE ON FUNCTION portal.add_own_child(text,uuid,text) TO goldleaf_portal_runtime`. Apply the migration and grant before merging, because merging deploys. Done for development and production on 30 December 2026.

## Screens

- **Phone navigation**: parents have a Forms tab, six tabs in all. Admin Forms stays under More. The bar is hidden while a form is being filled in.
- **Home, no child**: when forms are open, the Family forms card says "There are six forms to fill in, one of them optional.", gives the due date, and has the filled button "Add your child". The "No children have been added to your family yet." line is hidden then.
- **Home, children**: one child keeps the sentence "N forms still to return." More than one child gets a row each, name left and "N to return" or "All returned" right. The due date follows.
- **Forms, no child**: heading "Add your child", the line "Next come six forms, one of them optional. Your answers save as you go.", the due date, field "Child's full name", button "Add child and start forms". A parent in more than one family also chooses the family. After it is added the list of six forms replaces the panel.
- **Forms, with children**: below the lists, a closed text disclosure "Add another child". Open, it is a panel like the first one with "Only add a child who is not listed above." and the outline button "Add child".
- **Change name**: a closed text disclosure at the foot of each child's forms, also shown while forms are closed. Saving closes it and moves focus to that child's forms, which read out the new name.
- **Sessions and Learning, no child**: the empty line links to the forms page, "Go to family forms". It says that because a child can be added only while forms are open.
- **Forms closed or unreachable**: unchanged, apart from "Change name".

A failure keeps the typed name.

- A name that cannot be accepted: "Enter your child's full name.", or for a rename "Another child in your family already has that name.", on the field, which takes focus.
- Leaving the page and coming back does not move focus again.
- Access or connection failure: plain error text above the button.
- Forms closed, limit reached or function missing: a bordered notice replaces the button, with "Send Goldleaf a message".

## Privacy and safety

A child's name is already held for every enrolled family, so no new kind of data. Adding a child gives nobody else access: staff see only families an admin has assigned. The new child has no sessions and no invoices. A parent cannot remove a child. They message Goldleaf.

## Failure and rollback

Redeploy the previous application, or revoke the grant: the form then says to message Goldleaf. Children already added stay. To stop parents renaming, redeploy the previous application, which has no screen for it.

## Checks

SQL tests for each numbered rule and the grants, a concurrency check for two parents, unit tests for the card, the list and the action messages, and a local run as a parent with no child on a phone and a computer width through to a signed form.

Success: a parent with no child reaches the first question of Form 1 without help from Goldleaf.
