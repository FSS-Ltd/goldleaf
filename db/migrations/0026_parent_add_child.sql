-- Forward-only. Requires 0024. Caller identity is supplied only by the verified server boundary.
BEGIN;
-- The foreign keys briefly block writes to memberships and children. Fail rather than queue.
SET LOCAL lock_timeout = '3s';
DO $$ BEGIN
  IF to_regclass('portal.form_settings') IS NULL THEN
    RAISE EXCEPTION 'apply 0024_family_forms.sql first';
  END IF;
END $$;

CREATE FUNCTION portal.add_own_child(p_subject text, p_family uuid, p_name text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE actor uuid; child_name text := btrim(p_name, E' \t\r\n'); result uuid;
BEGIN
  -- Unlocked, so an outsider can never hold or wait on another family's row.
  IF NOT EXISTS (SELECT 1 FROM portal.memberships m
    WHERE m.subject = p_subject AND m.role = 'parent' AND m.family_id = p_family AND m.revoked_at IS NULL) THEN
    RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501';
  END IF;
  -- Family before membership, as removal does, so the two cannot deadlock.
  -- The family lock also runs two parents adding at once one after the other.
  PERFORM 1 FROM portal.families f WHERE f.id = p_family FOR NO KEY UPDATE;
  SELECT m.id INTO actor FROM portal.memberships m
    WHERE m.subject = p_subject AND m.role = 'parent' AND m.family_id = p_family AND m.revoked_at IS NULL FOR SHARE;
  IF actor IS NULL THEN RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501'; END IF;
  PERFORM 1 FROM portal.form_settings s WHERE s.open FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'forms closed' USING ERRCODE = '55000'; END IF;
  IF child_name IS NULL OR length(child_name) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'invalid child' USING ERRCODE = '22023';
  END IF;
  SELECT c.id INTO result FROM portal.children c
    WHERE c.family_id = p_family
      AND lower(regexp_replace(btrim(c.display_name, E' \t\r\n'), '\s+', ' ', 'g')) = lower(regexp_replace(child_name, '\s+', ' ', 'g'))
    ORDER BY c.created_at, c.id LIMIT 1;
  IF result IS NOT NULL THEN RETURN result; END IF;
  IF (SELECT count(*) FROM portal.children c WHERE c.family_id = p_family) >= 10 THEN
    RAISE EXCEPTION 'too many children' USING ERRCODE = '54000';
  END IF;
  INSERT INTO portal.children(family_id, display_name, created_by) VALUES (p_family, child_name, actor) RETURNING id INTO result;
  PERFORM pg_notify('portal_changes', json_build_object('kind', 'child', 'id', result)::text);
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION portal.add_own_child(text,uuid,text) FROM PUBLIC;

CREATE TABLE portal.child_name_changes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  child_id uuid NOT NULL REFERENCES portal.children(id),
  old_name text NOT NULL,
  new_name text NOT NULL,
  changed_by uuid NOT NULL REFERENCES portal.memberships(id),
  changed_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX child_name_changes_child ON portal.child_name_changes(child_id, id);
REVOKE ALL ON portal.child_name_changes FROM PUBLIC;

-- Was admin only. Now also an active parent of the child's family. The signature, and so the runtime grant, is unchanged.
CREATE OR REPLACE FUNCTION portal.rename_child(p_subject text, p_child uuid, p_name text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE actor uuid; family uuid; by_parent boolean := false; previous text; child_name text := btrim(p_name, E' \t\r\n');
BEGIN
  -- An unknown child has no family, so a parent is refused exactly as for someone else's child.
  SELECT c.family_id INTO family FROM portal.children c WHERE c.id = p_child;
  SELECT m.id INTO actor FROM portal.memberships m
    WHERE m.subject = p_subject AND m.role = 'admin' AND m.revoked_at IS NULL FOR SHARE;
  -- The same order as add_own_child: an unlocked check, the family, then the membership.
  IF actor IS NULL AND EXISTS (SELECT 1 FROM portal.memberships m
    WHERE m.subject = p_subject AND m.role = 'parent' AND m.family_id = family AND m.revoked_at IS NULL) THEN
    by_parent := true;
    PERFORM 1 FROM portal.families f WHERE f.id = family FOR NO KEY UPDATE;
    SELECT m.id INTO actor FROM portal.memberships m
      WHERE m.subject = p_subject AND m.role = 'parent' AND m.family_id = family AND m.revoked_at IS NULL FOR SHARE;
  END IF;
  IF actor IS NULL THEN RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501'; END IF;
  IF child_name IS NULL OR length(child_name) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'invalid child' USING ERRCODE = '22023';
  END IF;
  SELECT c.display_name INTO previous FROM portal.children c WHERE c.id = p_child FOR NO KEY UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'child not found' USING ERRCODE = '22023'; END IF;
  IF previous = child_name THEN RETURN; END IF;
  -- The same comparison as add_own_child.
  IF by_parent AND EXISTS (SELECT 1 FROM portal.children c
    WHERE c.family_id = family AND c.id <> p_child
      AND lower(regexp_replace(btrim(c.display_name, E' \t\r\n'), '\s+', ' ', 'g')) = lower(regexp_replace(child_name, '\s+', ' ', 'g'))) THEN
    RAISE EXCEPTION 'name already used' USING ERRCODE = '23505';
  END IF;
  UPDATE portal.children SET display_name = child_name WHERE id = p_child;
  INSERT INTO portal.child_name_changes(child_id, old_name, new_name, changed_by) VALUES (p_child, previous, child_name, actor);
  PERFORM pg_notify('portal_changes', json_build_object('kind', 'child', 'id', p_child)::text);
END $$;
COMMIT;
