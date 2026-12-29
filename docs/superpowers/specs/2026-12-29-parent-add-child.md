# Parents add their own child

29 December 2026. Extends `2026-12-28-family-forms.md`.

## Problem

Forms opened to parents on 29 December 2026 and nobody can fill one in. Forms are listed per child, and the live portal has families and parents but no children. Two things make it worse:

- `/parent/forms` tells the parent that Goldleaf needs to add their child. There is nothing they can do.
- The home page card is hidden when there is no child. On a phone that card is the only route to forms, so a phone user cannot reach the page at all.

The client asked on 29 December 2026 for the forms to be easier for parents to get to.

## Decision

A parent can add their own child from the forms page while forms are open, then goes straight to that child's six forms. This reverses the line "Parents cannot add children" in the family forms design. That line was the lead's call, made to avoid wrong records. The guards below keep that risk small. Admin can still register children as before.

Rejected: a warning to admin only (parents still wait), and creating a child when the invitation is sent (admin still types every name, and existing families stay stuck).

## Data

Migration `0026_parent_add_child.sql`. No table changes. `0025` belongs to the staff session care branch, and neither depends on the other.

`portal.add_own_child(p_subject text, p_family uuid, p_name text) RETURNS uuid`, SECURITY DEFINER, fixed search path, revoked from PUBLIC.

1. The subject must hold an active parent membership in that family. Anything else raises 42501, including admin and staff. This is checked before any lock, so an outsider never waits on a family row, and again under the lock.
2. Forms must be open, else 55000. This route exists only to reach the forms.
3. The name is 1 to 120 characters after trimming, else 22023. The application also requires at least one letter in any script; SQL does not, because that test depends on the database locale.
4. The family row is locked before the membership row, as removal does, so two parents adding at once run one after the other.
5. If the family already has a child with that name, ignoring case and repeated spaces, the existing id is returned. A double press, or both parents adding the same child, makes one record.
6. A family can hold at most 10 children by this route, else 54000.
7. The row records the parent's membership in `created_by`, which is the audit trail, and sends the same `portal_changes` notice as `portal.create_child`.

Runtime grant: `GRANT EXECUTE ON FUNCTION portal.add_own_child(text,uuid,text) TO goldleaf_portal_runtime`. Apply the migration and grant before merging, because merging deploys.

## Screens

- **Phone navigation**: parents have a Forms tab, six tabs in all. Admin Forms stays under More. The bar is hidden while a form is being filled in.
- **Home, no child**: when forms are open, the Family forms card says "There are six forms to fill in, one of them optional.", gives the due date, and has the filled button "Add your child". The "No children have been added to your family yet." line is hidden then.
- **Home, children**: one child keeps the sentence "N forms still to return." More than one child gets a row each, name left and "N to return" or "All returned" right. The due date follows.
- **Forms, no child**: heading "Add your child", the line "Next come six forms, one of them optional. Your answers save as you go.", the due date, field "Child's full name", button "Add child and start forms". A parent in more than one family also chooses the family. After it is added the list of six forms replaces the panel.
- **Forms, with children**: below the lists, a closed text disclosure "Add another child". Open, it is a panel like the first one with "Only add a child who is not listed above." and the outline button "Add child".
- **Forms closed or unreachable**: unchanged.

A failure keeps the typed name.

- A name that cannot be accepted: "Enter your child's full name." on the field, which takes focus.
- Access or connection failure: plain error text above the button.
- Forms closed, limit reached or function missing: a bordered notice replaces the button, with "Send Goldleaf a message".

## Privacy and safety

A child's name is already held for every enrolled family, so no new kind of data. Adding a child gives nobody else access: staff see only families an admin has assigned. The new child has no sessions and no invoices. A parent cannot rename or remove a child. They message Goldleaf.

## Failure and rollback

Redeploy the previous application, or revoke the grant: the form then says to message Goldleaf. Children already added stay.

## Checks

SQL tests for each numbered rule and the grants, a concurrency check for two parents, unit tests for the card, the list and the action messages, and a local run as a parent with no child on a phone and a computer width through to a signed form.

Success: a parent with no child reaches the first question of Form 1 without help from Goldleaf.
