-- Forward-only. Requires 0024. Caller identity is supplied only by the verified server boundary.
BEGIN;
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
COMMIT;
