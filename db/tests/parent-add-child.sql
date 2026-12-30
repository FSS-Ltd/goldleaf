\set ON_ERROR_STOP on
BEGIN;
CREATE ROLE add_child_runtime_test NOLOGIN;
GRANT USAGE ON SCHEMA portal TO add_child_runtime_test;
GRANT EXECUTE ON FUNCTION portal.add_own_child(text,uuid,text),portal.rename_child(text,uuid,text) TO add_child_runtime_test;

CREATE FUNCTION pg_temp.expect(p_state text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql; EXCEPTION WHEN OTHERS THEN IF SQLSTATE <> p_state THEN RAISE; END IF; RETURN; END;
  RAISE EXCEPTION 'expected % from %', p_state, p_sql;
END $$;
CREATE FUNCTION pg_temp.ok(p_ok boolean, p_label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF p_ok IS NOT TRUE THEN RAISE EXCEPTION 'failed: %', p_label; END IF; END $$;

INSERT INTO portal.memberships(subject,role) VALUES ('add-admin','admin'),('add-staff','staff');
SELECT portal.create_family('add-admin','Add one','a7260000-0000-4000-8000-000000000001');
SELECT portal.create_family('add-admin','Add two','a7260000-0000-4000-8000-000000000002');
INSERT INTO portal.memberships(subject,role,family_id) VALUES
  ('add-a','parent','a7260000-0000-4000-8000-000000000001'),
  ('add-b','parent','a7260000-0000-4000-8000-000000000001'),
  ('add-gone','parent','a7260000-0000-4000-8000-000000000001'),
  ('add-other','parent','a7260000-0000-4000-8000-000000000002');
INSERT INTO portal.staff_family_assignments(staff_id,family_id) SELECT id,'a7260000-0000-4000-8000-000000000001' FROM portal.memberships WHERE subject='add-staff';
SELECT portal.revoke_membership('add-admin',(SELECT id FROM portal.memberships WHERE subject='add-gone'));
SELECT portal.set_forms_gate('add-admin',false,NULL,NULL);

SELECT pg_temp.ok(NOT has_function_privilege('public','portal.add_own_child(text,uuid,text)','EXECUTE'),'PUBLIC execute');
SELECT pg_temp.ok(has_function_privilege('add_child_runtime_test','portal.add_own_child(text,uuid,text)','EXECUTE'),'runtime execute');
SELECT pg_temp.ok(NOT EXISTS(SELECT 1 FROM unnest(ARRAY['children','families','memberships','form_settings','child_name_changes']) t, unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE']) p WHERE has_table_privilege('add_child_runtime_test','portal.'||t,p)),'table privilege');

SET LOCAL ROLE add_child_runtime_test;
-- 1. Only an active parent of that family, checked before anything else.
SELECT pg_temp.expect('42501',format($q$SELECT portal.add_own_child(%L,%L,'Sam')$q$,s,f)) FROM (VALUES
  ('add-admin','a7260000-0000-4000-8000-000000000001'),('add-staff','a7260000-0000-4000-8000-000000000001'),
  ('add-gone','a7260000-0000-4000-8000-000000000001'),('add-other','a7260000-0000-4000-8000-000000000001'),
  ('add-nobody','a7260000-0000-4000-8000-000000000001'),(NULL,'a7260000-0000-4000-8000-000000000001'),
  ('add-a','a7260000-0000-4000-8000-000000000099'),('add-a',NULL)) v(s,f);
-- 2. Closed forms refuse.
SELECT pg_temp.expect('55000',$q$SELECT portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001','Sam')$q$);
RESET ROLE;
SELECT portal.set_forms_gate('add-admin',true,'https://example.test/privacy','https://example.test/terms');
SET LOCAL ROLE add_child_runtime_test;
-- 3. 1 to 120 characters after trimming.
SELECT pg_temp.expect('22023',format($q$SELECT portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001',%L)$q$,n))
  FROM unnest(ARRAY[NULL,'',E' \t\n ',repeat('a',121)]) n;
-- 5. The same name, ignoring case and repeated spaces, is the same child.
SELECT portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001',E'  Sam  Test \t') AS sam \gset
SELECT pg_temp.ok(portal.add_own_child(s,'a7260000-0000-4000-8000-000000000001',n)=:'sam','same child') FROM (VALUES
  ('add-a','Sam  Test'),('add-b','sam test'),('add-b',E'SAM\tTEST ')) v(s,n);
SELECT pg_temp.ok(portal.add_own_child('add-other','a7260000-0000-4000-8000-000000000002','Sam Test')<>:'sam','other family is separate');
RESET ROLE;
-- 7. Recorded against the parent.
SELECT pg_temp.ok((SELECT c.display_name='Sam  Test' AND m.subject='add-a' FROM portal.children c JOIN portal.memberships m ON m.id=c.created_by WHERE c.id=:'sam'),'trimmed and audited');
SELECT pg_temp.ok((SELECT count(*)=1 FROM portal.children WHERE family_id='a7260000-0000-4000-8000-000000000001'),'one record');
-- 6. At most ten, counting children admin registered.
SELECT portal.create_child('add-admin','a7260000-0000-4000-8000-000000000001','Admin child',gen_random_uuid());
SET LOCAL ROLE add_child_runtime_test;
SELECT pg_temp.ok(portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001','admin CHILD') IS NOT NULL,'admin child matched');
SELECT portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001','Child '||n) FROM generate_series(3,9) n;
SELECT portal.add_own_child('add-b','a7260000-0000-4000-8000-000000000001',repeat('a',120));
SELECT pg_temp.expect('54000',$q$SELECT portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001','Eleventh')$q$);
SELECT pg_temp.ok(portal.add_own_child('add-a','a7260000-0000-4000-8000-000000000001','Sam Test')=:'sam','existing child at the limit');
RESET ROLE;
SELECT pg_temp.ok((SELECT count(*)=10 FROM portal.children WHERE family_id='a7260000-0000-4000-8000-000000000001'),'ten children');

-- Renaming. An active parent of the child's family, or an admin. A refusal does not say whether the child exists.
SELECT portal.set_forms_gate('add-admin',false,NULL,NULL);
SET LOCAL ROLE add_child_runtime_test;
SELECT pg_temp.expect('42501',format('SELECT portal.rename_child(%L,%L,%L)',s,c,'Nope')) FROM (VALUES
  ('add-other',:'sam'),('add-gone',:'sam'),('add-staff',:'sam'),('add-nobody',:'sam'),(NULL,:'sam'),
  ('add-a','a7260000-0000-4000-8000-000000000099'),('add-a',NULL)) v(s,c);
SELECT pg_temp.expect('22023',format('SELECT portal.rename_child(%L,%L,%L)','add-a',:'sam',n)) FROM unnest(ARRAY[NULL,'',E' \t\n ',repeat('a',121)]) n;
SELECT pg_temp.expect('22023',$q$SELECT portal.rename_child('add-admin','a7260000-0000-4000-8000-000000000099','Nope')$q$);
-- A parent cannot make two children in the family look the same. An admin can.
SELECT pg_temp.expect('23505',format('SELECT portal.rename_child(%L,%L,%L)','add-b',:'sam',E'ADMIN\t child'));
-- Works while forms are closed, trims, allows a change of case, and skips a change that changes nothing.
SELECT portal.rename_child('add-a',:'sam',E'  sam test \t');
SELECT portal.rename_child('add-b',:'sam','sam test');
SELECT portal.rename_child('add-admin',:'sam','Admin child');
RESET ROLE;
SELECT pg_temp.ok((SELECT display_name='Admin child' FROM portal.children WHERE id=:'sam'),'renamed');
SELECT pg_temp.ok((SELECT array_agg(h.old_name||'>'||h.new_name||':'||m.subject ORDER BY h.id) FROM portal.child_name_changes h JOIN portal.memberships m ON m.id=h.changed_by WHERE h.child_id=:'sam')
  = ARRAY['Sam  Test>sam test:add-a','sam test>Admin child:add-admin'],'rename history');
SELECT pg_temp.ok(NOT has_function_privilege('public','portal.rename_child(text,uuid,text)','EXECUTE'),'PUBLIC rename');
ROLLBACK;
