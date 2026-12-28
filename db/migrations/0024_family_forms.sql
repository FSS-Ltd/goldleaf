-- Forward-only. Requires 0021. Caller identity is supplied only by the verified server boundary.
BEGIN;
-- The foreign keys briefly block writes to memberships and children. Fail rather than queue.
SET LOCAL lock_timeout = '3s';
DO $$ BEGIN
  IF to_regprocedure('portal.revoke_membership_checked(text,uuid,text,uuid,bigint)') IS NULL THEN
    RAISE EXCEPTION 'apply 0021_checked_membership_revocation.sql first';
  END IF;
END $$;
CREATE TABLE portal.form_settings (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  open boolean NOT NULL DEFAULT false,
  privacy_url text,
  terms_url text,
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_by uuid REFERENCES portal.memberships(id),
  CHECK (NOT open OR (privacy_url IS NOT NULL AND terms_url IS NOT NULL))
);
INSERT INTO portal.form_settings DEFAULT VALUES;
CREATE TABLE portal.form_drafts (
  child_id uuid NOT NULL,
  family_id uuid NOT NULL,
  form text NOT NULL CHECK (form IN ('registration','collection','health','about','photos','faith')),
  membership_id uuid NOT NULL REFERENCES portal.memberships(id),
  membership_generation bigint NOT NULL,
  answers jsonb NOT NULL CHECK (jsonb_typeof(answers) = 'object' AND octet_length(answers::text) <= 65536),
  revision bigint NOT NULL CHECK (revision > 0),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (child_id, form, membership_id),
  FOREIGN KEY (child_id, family_id) REFERENCES portal.children(id, family_id)
);
-- No direct families key: removal locks the family first, so a submission must not lock it afterwards.
CREATE TABLE portal.form_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL,
  family_id uuid NOT NULL,
  form text NOT NULL CHECK (form IN ('registration','collection','health','about','photos','faith')),
  version integer NOT NULL CHECK (version > 0),
  membership_id uuid NOT NULL REFERENCES portal.memberships(id),
  membership_generation bigint NOT NULL,
  revision bigint NOT NULL CHECK (revision > 0),
  child_name text NOT NULL,
  definition jsonb NOT NULL CHECK (jsonb_typeof(definition) = 'object' AND octet_length(definition::text) <= 65536),
  answers jsonb NOT NULL CHECK (jsonb_typeof(answers) = 'object' AND octet_length(answers::text) <= 65536),
  privacy_url text NOT NULL,
  terms_url text NOT NULL,
  signed_name text CHECK (signed_name = btrim(signed_name, E' \t\r\n') AND length(signed_name) BETWEEN 1 AND 120),
  request_id uuid NOT NULL UNIQUE,
  submitted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK ((form = 'about') = (signed_name IS NULL)),
  UNIQUE (child_id, form, version),
  FOREIGN KEY (child_id, family_id) REFERENCES portal.children(id, family_id)
);
CREATE TABLE portal.form_id_checks (
  submission_id uuid NOT NULL REFERENCES portal.form_submissions(id),
  collector_index integer NOT NULL CHECK (collector_index >= 0),
  seen_by uuid NOT NULL REFERENCES portal.memberships(id),
  seen_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (submission_id, collector_index)
);
CREATE TABLE portal.form_access_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  membership_id uuid NOT NULL REFERENCES portal.memberships(id),
  child_id uuid REFERENCES portal.children(id),
  action text NOT NULL CHECK (action IN ('forms_opened','forms_closed','read_child_forms','id_seen','id_unseen')),
  submission_id uuid REFERENCES portal.form_submissions(id),
  collector_index integer,
  privacy_url text,
  terms_url text,
  at timestamptz NOT NULL DEFAULT clock_timestamp()
);
REVOKE ALL ON portal.form_settings, portal.form_drafts, portal.form_submissions, portal.form_id_checks, portal.form_access_log FROM PUBLIC;
REVOKE ALL ON SEQUENCE portal.form_access_log_id_seq FROM PUBLIC;

CREATE FUNCTION portal.refuse_form_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
BEGIN
  RAISE EXCEPTION 'signed forms are immutable' USING ERRCODE = '55000';
END $$;
CREATE TRIGGER portal_form_submission_immutable BEFORE UPDATE OR DELETE ON portal.form_submissions
  FOR EACH ROW EXECUTE FUNCTION portal.refuse_form_change();
CREATE TRIGGER portal_form_submission_no_truncate BEFORE TRUNCATE ON portal.form_submissions
  FOR EACH STATEMENT EXECUTE FUNCTION portal.refuse_form_change();

-- Unsigned answers go with the access. Signed versions stay.
CREATE FUNCTION portal.discard_form_drafts() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
BEGIN
  DELETE FROM portal.form_drafts d WHERE d.membership_id = NEW.id;
  RETURN NULL;
END $$;
CREATE TRIGGER portal_membership_discard_form_drafts AFTER UPDATE OF revoked_at ON portal.memberships
  FOR EACH ROW WHEN (OLD.revoked_at IS NULL AND NEW.revoked_at IS NOT NULL) EXECUTE FUNCTION portal.discard_form_drafts();

CREATE FUNCTION portal.form_keys() RETURNS text[]
LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
  SELECT ARRAY['registration','collection','health','about','photos','faith'];
$$;
-- Holds the membership row that removal updates until the caller's transaction ends.
CREATE FUNCTION portal.require_form_parent(p_subject text, p_child uuid, OUT actor uuid, OUT generation bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
BEGIN
  SELECT m.id, m.access_generation INTO actor, generation
    FROM portal.children c JOIN portal.memberships m ON m.family_id = c.family_id
    WHERE c.id = p_child AND m.subject = p_subject AND m.role = 'parent' AND m.revoked_at IS NULL FOR SHARE OF m;
  IF actor IS NULL THEN RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501'; END IF;
END $$;

-- One count per parent, child and form across drafts and signatures. It never goes back,
-- so a page opened before a signature cannot save or sign over it.
CREATE FUNCTION portal.form_revision(p_child uuid, p_form text, p_membership uuid, p_generation bigint) RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
  SELECT coalesce(
    (SELECT d.revision FROM portal.form_drafts d WHERE d.child_id = p_child AND d.form = p_form AND d.membership_id = p_membership AND d.membership_generation = p_generation),
    (SELECT max(s.revision) FROM portal.form_submissions s WHERE s.child_id = p_child AND s.form = p_form AND s.membership_id = p_membership), 0);
$$;

CREATE FUNCTION portal.forms_gate(p_subject text)
RETURNS TABLE(open boolean, privacy_url text, terms_url text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM portal.memberships m WHERE m.subject = p_subject AND m.revoked_at IS NULL) THEN
    RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT s.open, s.privacy_url, s.terms_url FROM portal.form_settings s;
END $$;

CREATE FUNCTION portal.set_forms_gate(p_subject text, p_open boolean, p_privacy_url text, p_terms_url text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE actor uuid;
BEGIN
  actor := portal.require_admin(p_subject);
  IF p_open IS NULL OR (p_open AND (p_privacy_url IS NULL OR p_terms_url IS NULL))
    OR EXISTS (SELECT 1 FROM unnest(ARRAY[p_privacy_url, p_terms_url]) u(url) WHERE u.url !~ '^https://[^\s]+$' OR length(u.url) > 500) THEN
    RAISE EXCEPTION 'invalid forms gate' USING ERRCODE = '22023';
  END IF;
  UPDATE portal.form_settings s SET open = p_open, privacy_url = coalesce(p_privacy_url, s.privacy_url),
    terms_url = coalesce(p_terms_url, s.terms_url), updated_at = clock_timestamp(), updated_by = actor;
  INSERT INTO portal.form_access_log(membership_id, action, privacy_url, terms_url)
    SELECT actor, CASE WHEN p_open THEN 'forms_opened' ELSE 'forms_closed' END, s.privacy_url, s.terms_url FROM portal.form_settings s;
END $$;

CREATE FUNCTION portal.list_parent_forms(p_subject text)
RETURNS TABLE(child_id uuid, family_id uuid, child_name text, form text, draft_updated_at timestamptz, own_submitted_at timestamptz, family_submitted_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
BEGIN
  PERFORM 1 FROM portal.memberships m WHERE m.subject = p_subject AND m.role = 'parent' AND m.revoked_at IS NULL FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT c.id, c.family_id, c.display_name, k.key, d.updated_at,
      (SELECT max(s.submitted_at) FROM portal.form_submissions s WHERE s.child_id = c.id AND s.form = k.key AND s.membership_id = m.id),
      (SELECT max(s.submitted_at) FROM portal.form_submissions s WHERE s.child_id = c.id AND s.form = k.key)
    FROM portal.memberships m
    JOIN portal.children c ON c.family_id = m.family_id
    CROSS JOIN unnest(portal.form_keys()) WITH ORDINALITY k(key, position)
    LEFT JOIN portal.form_drafts d ON d.child_id = c.id AND d.form = k.key AND d.membership_id = m.id AND d.membership_generation = m.access_generation
    WHERE m.subject = p_subject AND m.role = 'parent' AND m.revoked_at IS NULL
    ORDER BY c.created_at, c.id, k.position;
END $$;

CREATE FUNCTION portal.read_parent_form(p_subject text, p_child uuid, p_form text)
RETURNS TABLE(child_name text, draft_answers jsonb, draft_revision bigint, submitted_answers jsonb, submitted_version integer, submitted_at timestamptz, family_submitted_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE parent record;
BEGIN
  parent := portal.require_form_parent(p_subject, p_child);
  IF p_form IS NULL OR p_form <> ALL (portal.form_keys()) THEN RAISE EXCEPTION 'invalid form' USING ERRCODE = '22023'; END IF;
  RETURN QUERY SELECT c.display_name, d.answers, portal.form_revision(p_child, p_form, parent.actor, parent.generation), own.answers, own.version, own.submitted_at,
      (SELECT max(s.submitted_at) FROM portal.form_submissions s WHERE s.child_id = c.id AND s.form = p_form)
    FROM portal.children c
    LEFT JOIN portal.form_drafts d ON d.child_id = c.id AND d.form = p_form AND d.membership_id = parent.actor AND d.membership_generation = parent.generation
    LEFT JOIN LATERAL (SELECT s.answers, s.version, s.submitted_at FROM portal.form_submissions s
      WHERE s.child_id = c.id AND s.form = p_form AND s.membership_id = parent.actor ORDER BY s.version DESC LIMIT 1) own ON true
    WHERE c.id = p_child;
END $$;

CREATE FUNCTION portal.save_form_draft(p_subject text, p_child uuid, p_form text, p_answers jsonb, p_expected_revision bigint) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE parent record;
BEGIN
  parent := portal.require_form_parent(p_subject, p_child);
  IF p_form IS NULL OR p_form <> ALL (portal.form_keys()) OR p_expected_revision IS NULL OR p_answers IS NULL
    OR jsonb_typeof(p_answers) <> 'object' OR octet_length(p_answers::text) > 65536 THEN
    RAISE EXCEPTION 'invalid draft' USING ERRCODE = '22023';
  END IF;
  PERFORM 1 FROM portal.form_settings s WHERE s.open FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'forms closed' USING ERRCODE = '55000'; END IF;
  -- Serialises with submission, so a late save cannot recreate a submitted draft.
  PERFORM 1 FROM portal.children c WHERE c.id = p_child FOR NO KEY UPDATE;
  IF portal.form_revision(p_child, p_form, parent.actor, parent.generation) <> p_expected_revision THEN RAISE EXCEPTION 'draft changed' USING ERRCODE = '40001'; END IF;
  INSERT INTO portal.form_drafts(child_id, family_id, form, membership_id, membership_generation, answers, revision)
    SELECT c.id, c.family_id, p_form, parent.actor, parent.generation, p_answers, p_expected_revision + 1 FROM portal.children c WHERE c.id = p_child
    ON CONFLICT (child_id, form, membership_id) DO UPDATE SET membership_generation = EXCLUDED.membership_generation,
      answers = EXCLUDED.answers, revision = EXCLUDED.revision, updated_at = clock_timestamp();
  RETURN p_expected_revision + 1;
END $$;

CREATE FUNCTION portal.submit_form(p_subject text, p_child uuid, p_form text, p_definition jsonb, p_answers jsonb, p_signed_name text, p_expected_revision bigint, p_request uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE parent record; child portal.children%ROWTYPE; previous portal.form_submissions%ROWTYPE; settings portal.form_settings%ROWTYPE; signature text := btrim(p_signed_name, E' \t\r\n'); result uuid;
BEGIN
  parent := portal.require_form_parent(p_subject, p_child);
  IF p_form IS NULL OR p_form <> ALL (portal.form_keys()) OR p_expected_revision IS NULL OR p_request IS NULL
    OR p_definition IS NULL OR jsonb_typeof(p_definition) <> 'object' OR octet_length(p_definition::text) > 65536
    OR p_answers IS NULL OR jsonb_typeof(p_answers) <> 'object' OR octet_length(p_answers::text) > 65536
    OR (p_form = 'about' AND p_signed_name IS NOT NULL)
    OR (p_form <> 'about' AND (signature IS NULL OR length(signature) NOT BETWEEN 1 AND 120)) THEN
    RAISE EXCEPTION 'invalid submission' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO settings FROM portal.form_settings s FOR SHARE;
  SELECT * INTO child FROM portal.children c WHERE c.id = p_child FOR NO KEY UPDATE;
  SELECT * INTO previous FROM portal.form_submissions s WHERE s.request_id = p_request;
  IF FOUND THEN
    IF previous.membership_id <> parent.actor OR previous.child_id <> p_child OR previous.form <> p_form
      OR previous.answers <> p_answers OR previous.signed_name IS DISTINCT FROM signature THEN
      RAISE EXCEPTION 'request already used' USING ERRCODE = '22023';
    END IF;
    RETURN previous.id;
  END IF;
  -- Consent that was given can always be changed, open or closed.
  IF settings.open IS NOT TRUE AND NOT (p_form IN ('photos','faith') AND EXISTS (SELECT 1 FROM portal.form_submissions s
      WHERE s.child_id = p_child AND s.form = p_form AND s.membership_id = parent.actor)) THEN
    RAISE EXCEPTION 'forms closed' USING ERRCODE = '55000';
  END IF;
  IF portal.form_revision(p_child, p_form, parent.actor, parent.generation) <> p_expected_revision THEN
    RAISE EXCEPTION 'draft changed' USING ERRCODE = '40001';
  END IF;
  -- Signed versions cannot be deleted, so repeated signing has a ceiling far above real use.
  IF (SELECT count(*) FROM portal.form_submissions s WHERE s.child_id = p_child AND s.form = p_form AND s.membership_id = parent.actor) >= 50 THEN
    RAISE EXCEPTION 'too many versions' USING ERRCODE = '22023';
  END IF;
  INSERT INTO portal.form_submissions(child_id, family_id, form, version, membership_id, membership_generation, revision, child_name, definition, answers, privacy_url, terms_url, signed_name, request_id)
    SELECT p_child, child.family_id, p_form, coalesce(max(s.version), 0) + 1, parent.actor, parent.generation, p_expected_revision + 1, child.display_name, p_definition, p_answers, settings.privacy_url, settings.terms_url, signature, p_request
      FROM portal.form_submissions s WHERE s.child_id = p_child AND s.form = p_form
    RETURNING id INTO result;
  DELETE FROM portal.form_drafts d WHERE d.child_id = p_child AND d.form = p_form AND d.membership_id = parent.actor;
  PERFORM pg_notify('portal_changes',json_build_object('kind','child','id',p_child)::text);
  RETURN result;
END $$;

CREATE FUNCTION portal.list_admin_forms(p_subject text)
RETURNS TABLE(child_id uuid, family_id uuid, family_name text, child_name text, form text, version integer, submitted_at timestamptz, has_draft boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
BEGIN
  PERFORM portal.require_admin(p_subject);
  RETURN QUERY SELECT c.id, c.family_id, f.display_name, c.display_name, k.key, latest.version, latest.submitted_at,
      EXISTS (SELECT 1 FROM portal.form_drafts d JOIN portal.memberships m ON m.id = d.membership_id
        WHERE d.child_id = c.id AND d.form = k.key AND m.revoked_at IS NULL AND m.access_generation = d.membership_generation)
    FROM portal.children c
    JOIN portal.families f ON f.id = c.family_id
    CROSS JOIN unnest(portal.form_keys()) WITH ORDINALITY k(key, position)
    LEFT JOIN LATERAL (SELECT s.version, s.submitted_at FROM portal.form_submissions s
      WHERE s.child_id = c.id AND s.form = k.key ORDER BY s.version DESC LIMIT 1) latest ON true
    ORDER BY f.created_at, f.id, c.created_at, c.id, k.position;
END $$;

CREATE FUNCTION portal.read_admin_child_forms(p_subject text, p_child uuid)
RETURNS TABLE(submission_id uuid, form text, version integer, membership_id uuid, signer_active boolean, child_name text, definition jsonb, answers jsonb, signed_name text, submitted_at timestamptz, id_seen_indexes integer[], privacy_url text, terms_url text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE actor uuid;
BEGIN
  actor := portal.require_admin(p_subject);
  IF NOT EXISTS (SELECT 1 FROM portal.children c WHERE c.id = p_child) THEN RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501'; END IF;
  INSERT INTO portal.form_access_log(membership_id, child_id, action) VALUES (actor, p_child, 'read_child_forms');
  RETURN QUERY SELECT s.id, s.form, s.version, s.membership_id, m.revoked_at IS NULL, s.child_name, s.definition, s.answers, s.signed_name, s.submitted_at,
      ARRAY(SELECT i.collector_index FROM portal.form_id_checks i WHERE i.submission_id = s.id ORDER BY i.collector_index),
      s.privacy_url, s.terms_url
    FROM portal.form_submissions s JOIN portal.memberships m ON m.id = s.membership_id
    WHERE s.child_id = p_child ORDER BY s.submitted_at DESC, s.version DESC, s.id;
END $$;

CREATE FUNCTION portal.set_collector_id_seen(p_subject text, p_submission uuid, p_index integer, p_seen boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portal, pg_temp AS $$
DECLARE actor uuid; target portal.form_submissions%ROWTYPE;
BEGIN
  actor := portal.require_admin(p_subject);
  SELECT * INTO target FROM portal.form_submissions s WHERE s.id = p_submission;
  IF NOT FOUND THEN RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501'; END IF;
  IF p_seen IS NULL OR p_index IS NULL OR p_index < 0 OR target.form <> 'collection'
    OR jsonb_typeof(target.answers->'collectors') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'invalid collector' USING ERRCODE = '22023';
  END IF;
  IF p_index >= jsonb_array_length(target.answers->'collectors') THEN RAISE EXCEPTION 'invalid collector' USING ERRCODE = '22023'; END IF;
  IF p_seen THEN
    INSERT INTO portal.form_id_checks(submission_id, collector_index, seen_by) VALUES (p_submission, p_index, actor) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM portal.form_id_checks i WHERE i.submission_id = p_submission AND i.collector_index = p_index;
  END IF;
  INSERT INTO portal.form_access_log(membership_id, child_id, action, submission_id, collector_index)
    VALUES (actor, target.child_id, CASE WHEN p_seen THEN 'id_seen' ELSE 'id_unseen' END, p_submission, p_index);
  PERFORM pg_notify('portal_changes',json_build_object('kind','child','id',target.child_id)::text);
END $$;
REVOKE ALL ON FUNCTION portal.refuse_form_change(), portal.discard_form_drafts(), portal.form_keys(), portal.require_form_parent(text,uuid), portal.form_revision(uuid,text,uuid,bigint), portal.forms_gate(text), portal.set_forms_gate(text,boolean,text,text), portal.list_parent_forms(text), portal.read_parent_form(text,uuid,text), portal.save_form_draft(text,uuid,text,jsonb,bigint), portal.submit_form(text,uuid,text,jsonb,jsonb,text,bigint,uuid), portal.list_admin_forms(text), portal.read_admin_child_forms(text,uuid), portal.set_collector_id_seen(text,uuid,integer,boolean) FROM PUBLIC;
COMMIT;
