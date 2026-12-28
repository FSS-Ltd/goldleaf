\set ON_ERROR_STOP on
BEGIN;
CREATE ROLE forms_runtime_test NOLOGIN;
GRANT USAGE ON SCHEMA portal TO forms_runtime_test;
GRANT EXECUTE ON FUNCTION portal.forms_gate(text),portal.set_forms_gate(text,boolean,text,text),portal.list_parent_forms(text),portal.read_parent_form(text,uuid,text),portal.save_form_draft(text,uuid,text,jsonb,bigint),portal.submit_form(text,uuid,text,jsonb,jsonb,text,bigint,uuid),portal.list_admin_forms(text),portal.read_admin_child_forms(text,uuid),portal.set_collector_id_seen(text,uuid,integer,boolean) TO forms_runtime_test;

CREATE FUNCTION pg_temp.expect(p_state text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql; EXCEPTION WHEN OTHERS THEN IF SQLSTATE <> p_state THEN RAISE; END IF; RETURN; END;
  RAISE EXCEPTION 'expected % from %', p_state, p_sql;
END $$;
CREATE FUNCTION pg_temp.ok(p_ok boolean, p_label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF p_ok IS NOT TRUE THEN RAISE EXCEPTION 'failed: %', p_label; END IF; END $$;
CREATE FUNCTION pg_temp.submit(p_subject text,p_child text,p_form text,p_answers jsonb,p_name text,p_revision bigint,p_request text) RETURNS uuid
LANGUAGE sql AS $$ SELECT portal.submit_form(p_subject,p_child::uuid,p_form,'{"v":"1"}',p_answers,p_name,p_revision,p_request::uuid) $$;

INSERT INTO portal.memberships(subject,role) VALUES ('forms-admin','admin'),('forms-staff','staff');
SELECT portal.create_family('forms-admin','Forms one','61000000-0000-4000-8000-000000000001');
SELECT portal.create_family('forms-admin','Forms two','61000000-0000-4000-8000-000000000002');
SELECT portal.create_child('forms-admin','61000000-0000-4000-8000-000000000001','Child one','62000000-0000-4000-8000-000000000001');
SELECT portal.create_child('forms-admin','61000000-0000-4000-8000-000000000001','Child sibling','62000000-0000-4000-8000-000000000002');
SELECT portal.create_child('forms-admin','61000000-0000-4000-8000-000000000002','Child other','62000000-0000-4000-8000-000000000003');
INSERT INTO portal.memberships(subject,role,family_id) VALUES
  ('forms-a','parent','61000000-0000-4000-8000-000000000001'),
  ('forms-b','parent','61000000-0000-4000-8000-000000000001'),
  ('forms-gone','parent','61000000-0000-4000-8000-000000000001'),
  ('forms-back','parent','61000000-0000-4000-8000-000000000001'),
  ('forms-other','parent','61000000-0000-4000-8000-000000000002');
INSERT INTO portal.staff_family_assignments(staff_id,family_id) SELECT id,'61000000-0000-4000-8000-000000000001' FROM portal.memberships WHERE subject='forms-staff';
SELECT portal.revoke_membership('forms-admin',(SELECT id FROM portal.memberships WHERE subject='forms-gone'));

SELECT pg_temp.ok(NOT EXISTS(SELECT 1 FROM unnest(ARRAY['portal.forms_gate(text)','portal.set_forms_gate(text,boolean,text,text)','portal.list_parent_forms(text)','portal.read_parent_form(text,uuid,text)','portal.save_form_draft(text,uuid,text,jsonb,bigint)','portal.submit_form(text,uuid,text,jsonb,jsonb,text,bigint,uuid)','portal.list_admin_forms(text)','portal.read_admin_child_forms(text,uuid)','portal.set_collector_id_seen(text,uuid,integer,boolean)','portal.require_form_parent(text,uuid)','portal.form_keys()','portal.refuse_form_change()','portal.discard_form_drafts()','portal.form_revision(uuid,text,uuid,bigint)']) f WHERE has_function_privilege('public',f,'EXECUTE')),'PUBLIC execute');
SELECT pg_temp.ok(NOT has_function_privilege('forms_runtime_test','portal.require_form_parent(text,uuid)','EXECUTE') AND NOT has_function_privilege('forms_runtime_test','portal.form_keys()','EXECUTE') AND NOT has_function_privilege('forms_runtime_test','portal.form_revision(uuid,text,uuid,bigint)','EXECUTE'),'internal helper granted');
SELECT pg_temp.ok(NOT EXISTS(SELECT 1 FROM unnest(ARRAY['form_settings','form_drafts','form_submissions','form_id_checks','form_access_log']) t, unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE']) p WHERE has_table_privilege('forms_runtime_test','portal.'||t,p)),'table privilege');

SET LOCAL ROLE forms_runtime_test;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['form_settings','form_drafts','form_submissions','form_id_checks','form_access_log'] LOOP
    PERFORM pg_temp.expect('42501',format('SELECT * FROM portal.%I',t));
  END LOOP;
END $$;

-- Closed by default.
SELECT pg_temp.ok((SELECT NOT open AND privacy_url IS NULL AND terms_url IS NULL FROM portal.forms_gate(s)),'default gate '||s) FROM unnest(ARRAY['forms-admin','forms-staff','forms-a']) s;
SELECT pg_temp.expect('42501',format('SELECT * FROM portal.forms_gate(%L)',s)) FROM unnest(ARRAY['forms-gone','forms-nobody',NULL]) s;
SELECT pg_temp.expect('55000',$q$SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','health','{}',0)$q$);
SELECT pg_temp.expect('55000',format($q$SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001',%L,'{}','A Parent',0,'63000000-0000-4000-8000-000000000001')$q$,f))
  FROM unnest(ARRAY['registration','collection','health','photos','faith']) f;
SELECT pg_temp.expect('42501',format($q$SELECT portal.set_forms_gate(%L,true,'https://example.test/p','https://example.test/t')$q$,s)) FROM unnest(ARRAY['forms-a','forms-other','forms-staff','forms-gone','forms-nobody']) s;
SELECT pg_temp.expect('22023',format('SELECT portal.set_forms_gate(%L,true,%L,%L)','forms-admin',p,t)) FROM (VALUES
  (NULL,'https://example.test/t'),('https://example.test/p',NULL),
  ('http://example.test/p','https://example.test/t'),('https://example.test/p','http://example.test/t'),
  ('example.test/p','https://example.test/t'),('https://exa mple.test','https://example.test/t'),('https://','https://example.test/t'),
  ('https://example.test/'||repeat('a',500),'https://example.test/t')) v(p,t);
SELECT pg_temp.expect('22023',$q$SELECT portal.set_forms_gate('forms-admin',false,'http://example.test/p',NULL)$q$);
SELECT pg_temp.expect('22023',$q$SELECT portal.set_forms_gate('forms-admin',NULL,NULL,NULL)$q$);
SELECT portal.set_forms_gate('forms-admin',false,NULL,NULL);
SELECT portal.set_forms_gate('forms-admin',true,'https://example.test/privacy','https://example.test/terms');
SELECT pg_temp.ok((SELECT open AND privacy_url='https://example.test/privacy' AND terms_url='https://example.test/terms' FROM portal.forms_gate('forms-b')),'open gate');

-- Parent list.
SELECT pg_temp.ok((SELECT count(*)=12 AND count(DISTINCT child_id)=2 AND bool_and(family_id='61000000-0000-4000-8000-000000000001') AND bool_and(draft_updated_at IS NULL AND own_submitted_at IS NULL AND family_submitted_at IS NULL) FROM portal.list_parent_forms('forms-a')),'own list');
SELECT pg_temp.ok((SELECT count(*)=6 AND bool_and(child_name='Child other') FROM portal.list_parent_forms('forms-other')),'other list');
SELECT pg_temp.expect('42501',format('SELECT * FROM portal.list_parent_forms(%L)',s)) FROM unnest(ARRAY['forms-admin','forms-staff','forms-gone','forms-nobody']) s;

-- Drafts.
SELECT pg_temp.ok(portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"nuts"}',0)=1,'first revision');
SELECT pg_temp.ok(portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"eggs"}',1)=2,'second revision');
SELECT pg_temp.expect('40001',format($q$SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','health','{}',%s)$q$,r)) FROM unnest(ARRAY[0,1,3]) r;
SELECT pg_temp.expect('40001',$q$SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','about','{}',1)$q$);
SELECT pg_temp.expect('22023',format($q$SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001',%L,%L,%L)$q$,f,a,r)) FROM (VALUES
  ('health','[]',2),('health','"x"',2),('health','null',2),('health',NULL,2),('health','{}',NULL),('bogus','{}',0),(NULL,'{}',0),
  ('health',jsonb_build_object('x',repeat('a',65536))::text,2)) v(f,a,r);
SELECT pg_temp.expect('42501',format($q$SELECT portal.save_form_draft(%L,%L,'health','{}',0)$q$,s,c)) FROM (VALUES
  ('forms-other','62000000-0000-4000-8000-000000000001'),('forms-a','62000000-0000-4000-8000-000000000003'),
  ('forms-staff','62000000-0000-4000-8000-000000000001'),('forms-admin','62000000-0000-4000-8000-000000000001'),
  ('forms-gone','62000000-0000-4000-8000-000000000001'),('forms-a','62000000-0000-4000-8000-000000000099'),('forms-a',NULL)) v(s,c);
SELECT pg_temp.ok((SELECT count(*)=1 AND min(child_name)='Child one' AND bool_and(draft_revision=2 AND draft_answers='{"allergy":"eggs"}' AND submitted_answers IS NULL AND submitted_version IS NULL) FROM portal.read_parent_form('forms-a','62000000-0000-4000-8000-000000000001','health')),'own draft');
SELECT pg_temp.ok((SELECT count(*)=1 AND bool_and(draft_revision=0 AND draft_answers IS NULL) FROM portal.read_parent_form('forms-b','62000000-0000-4000-8000-000000000001','health')),'sibling parent sees draft');
SELECT pg_temp.ok((SELECT draft_updated_at IS NULL FROM portal.list_parent_forms('forms-b') WHERE child_id='62000000-0000-4000-8000-000000000001' AND form='health'),'sibling parent sees draft time');
SELECT pg_temp.expect('42501',format($q$SELECT * FROM portal.read_parent_form(%L,%L,'health')$q$,s,c)) FROM (VALUES
  ('forms-other','62000000-0000-4000-8000-000000000001'),('forms-a','62000000-0000-4000-8000-000000000003'),
  ('forms-staff','62000000-0000-4000-8000-000000000001'),('forms-admin','62000000-0000-4000-8000-000000000001'),
  ('forms-gone','62000000-0000-4000-8000-000000000001'),('forms-a','62000000-0000-4000-8000-000000000099')) v(s,c);
SELECT pg_temp.expect('22023',$q$SELECT * FROM portal.read_parent_form('forms-a','62000000-0000-4000-8000-000000000001','bogus')$q$);

-- Submission.
SELECT pg_temp.expect('42501',format($q$SELECT pg_temp.submit(%L,%L,'health','{}','Name',0,'63000000-0000-4000-8000-000000000002')$q$,s,c)) FROM (VALUES
  ('forms-other','62000000-0000-4000-8000-000000000001'),('forms-a','62000000-0000-4000-8000-000000000003'),
  ('forms-staff','62000000-0000-4000-8000-000000000001'),('forms-admin','62000000-0000-4000-8000-000000000001'),
  ('forms-gone','62000000-0000-4000-8000-000000000001'),('forms-a','62000000-0000-4000-8000-000000000099')) v(s,c);
SELECT pg_temp.expect('22023',format($q$SELECT portal.submit_form('forms-a','62000000-0000-4000-8000-000000000001',%L,%L,%L,%L,%L,%L)$q$,f,d,a,n,r,q)) FROM (VALUES
  ('health','{}','{}',NULL,2,'63000000-0000-4000-8000-000000000002'),
  ('health','{}','{}',E' \t\n ',2,'63000000-0000-4000-8000-000000000002'),
  ('health','{}','{}',repeat('a',121),2,'63000000-0000-4000-8000-000000000002'),
  ('about','{}','{}','A Parent',0,'63000000-0000-4000-8000-000000000002'),
  ('health','[]','{}','A Parent',2,'63000000-0000-4000-8000-000000000002'),
  ('health','{}','[]','A Parent',2,'63000000-0000-4000-8000-000000000002'),
  ('health',jsonb_build_object('x',repeat('a',65536))::text,'{}','A Parent',2,'63000000-0000-4000-8000-000000000002'),
  ('health','{}',jsonb_build_object('x',repeat('a',65536))::text,'A Parent',2,'63000000-0000-4000-8000-000000000002'),
  ('health',NULL,'{}','A Parent',2,'63000000-0000-4000-8000-000000000002'),
  ('health','{}','{}','A Parent',NULL,'63000000-0000-4000-8000-000000000002'),
  ('health','{}','{}','A Parent',2,NULL),
  ('bogus','{}','{}','A Parent',0,'63000000-0000-4000-8000-000000000002')) v(f,d,a,n,r,q);
SELECT pg_temp.expect('40001',format($q$SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','health','{}','A Parent',%s,'63000000-0000-4000-8000-000000000002')$q$,r)) FROM unnest(ARRAY[0,1,3]) r;
SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"eggs"}','  A Parent  ',2,'63000000-0000-4000-8000-000000000003') AS first_id \gset
SELECT pg_temp.ok(pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"eggs"}','A Parent',2,'63000000-0000-4000-8000-000000000003')=:'first_id','replay');
SELECT pg_temp.expect('22023',format($q$SELECT pg_temp.submit(%L,%L,%L,%L,%L,0,'63000000-0000-4000-8000-000000000003')$q$,s,c,f,a,n)) FROM (VALUES
  ('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"none"}','A Parent'),
  ('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"eggs"}','Another Name'),
  ('forms-a','62000000-0000-4000-8000-000000000001','registration','{"allergy":"eggs"}','A Parent'),
  ('forms-a','62000000-0000-4000-8000-000000000002','health','{"allergy":"eggs"}','A Parent'),
  ('forms-b','62000000-0000-4000-8000-000000000001','health','{"allergy":"eggs"}','A Parent'),
  ('forms-other','62000000-0000-4000-8000-000000000003','health','{"allergy":"eggs"}','A Parent')) v(s,c,f,a,n);
-- A page opened before the signature cannot save or sign over it.
SELECT pg_temp.expect('40001',format($q$SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"none"}',%s)$q$,r)) FROM generate_series(0,2) r;
SELECT pg_temp.expect('40001',format($q$SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"none"}','A Parent',%s,'63000000-0000-4000-8000-000000000014')$q$,r)) FROM generate_series(0,2) r;
SELECT pg_temp.ok((SELECT draft_revision=3 AND draft_answers IS NULL AND submitted_version=1 AND submitted_answers='{"allergy":"eggs"}' AND submitted_at=family_submitted_at FROM portal.read_parent_form('forms-a','62000000-0000-4000-8000-000000000001','health')),'own submission');
SELECT pg_temp.ok((SELECT submitted_answers IS NULL AND submitted_version IS NULL AND submitted_at IS NULL AND draft_answers IS NULL AND family_submitted_at IS NOT NULL FROM portal.read_parent_form('forms-b','62000000-0000-4000-8000-000000000001','health')),'sibling parent sees answers');
SELECT pg_temp.ok((SELECT own_submitted_at IS NULL AND family_submitted_at IS NOT NULL FROM portal.list_parent_forms('forms-b') WHERE child_id='62000000-0000-4000-8000-000000000001' AND form='health'),'sibling parent list');
SELECT pg_temp.ok((SELECT bool_and(family_submitted_at IS NULL) FROM portal.list_parent_forms('forms-other')),'other family list');

-- Versions count across both parents.
SELECT pg_temp.submit('forms-b','62000000-0000-4000-8000-000000000001','health','{"allergy":"milk"}','B Parent',0,'63000000-0000-4000-8000-000000000004');
SELECT pg_temp.ok((SELECT submitted_version=2 FROM portal.read_parent_form('forms-b','62000000-0000-4000-8000-000000000001','health')),'second parent version');
SELECT pg_temp.ok((SELECT submitted_version=1 AND family_submitted_at>submitted_at FROM portal.read_parent_form('forms-a','62000000-0000-4000-8000-000000000001','health')),'first parent keeps own');
SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','about','{"likes":"art"}',NULL,0,'63000000-0000-4000-8000-000000000005');
SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','collection','{"collectors":[{"name":"One"},{"name":"Two"}]}','A Parent',0,'63000000-0000-4000-8000-000000000006') AS collection_id \gset
SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','registration','{"collectors":"One"}','A Parent',0,'63000000-0000-4000-8000-000000000007') AS registration_id \gset
SELECT pg_temp.submit('forms-b','62000000-0000-4000-8000-000000000001','collection','{"collectors":"One"}','B Parent',0,'63000000-0000-4000-8000-000000000008') AS bad_list_id \gset
SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','photos','{"web":"yes"}','A Parent',0,'63000000-0000-4000-8000-000000000009');

-- Withdrawal works when closed, for photos and faith the caller already signed.
SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','photos','{"web":"no"}',1);
SELECT portal.set_forms_gate('forms-admin',false,NULL,NULL);
SELECT pg_temp.ok((SELECT NOT open AND privacy_url='https://example.test/privacy' AND terms_url='https://example.test/terms' FROM portal.forms_gate('forms-a')),'links kept');
SELECT pg_temp.expect('55000',$q$SELECT portal.save_form_draft('forms-a','62000000-0000-4000-8000-000000000001','photos','{}',1)$q$);
SELECT pg_temp.expect('55000',format($q$SELECT pg_temp.submit(%L,%L,%L,'{}','A Parent',0,'63000000-0000-4000-8000-000000000010')$q$,s,c,f)) FROM (VALUES
  ('forms-b','62000000-0000-4000-8000-000000000001','photos'),
  ('forms-a','62000000-0000-4000-8000-000000000002','photos'),
  ('forms-a','62000000-0000-4000-8000-000000000001','faith'),
  ('forms-a','62000000-0000-4000-8000-000000000001','health')) v(s,c,f);
SELECT pg_temp.expect('40001',$q$SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','photos','{"web":"no"}','A Parent',0,'63000000-0000-4000-8000-000000000010')$q$);
SELECT pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','photos','{"web":"no"}','A Parent',2,'63000000-0000-4000-8000-000000000010');
SELECT pg_temp.ok((SELECT submitted_version=2 AND submitted_answers='{"web":"no"}' FROM portal.read_parent_form('forms-a','62000000-0000-4000-8000-000000000001','photos')),'withdrawal');
SELECT pg_temp.ok(pg_temp.submit('forms-a','62000000-0000-4000-8000-000000000001','health','{"allergy":"eggs"}','A Parent',2,'63000000-0000-4000-8000-000000000003')=:'first_id','replay after close');
SELECT portal.set_forms_gate('forms-admin',true,'https://example.test/privacy','https://example.test/terms');

-- Admin.
SELECT pg_temp.expect('42501',format(q,s)) FROM unnest(ARRAY['forms-a','forms-b','forms-other','forms-staff','forms-gone','forms-nobody']) s,
  unnest(ARRAY['SELECT * FROM portal.list_admin_forms(%L)',
    $q$SELECT * FROM portal.read_admin_child_forms(%L,'62000000-0000-4000-8000-000000000001')$q$,
    'SELECT portal.set_collector_id_seen(%L,'''||:'collection_id'||''',0,true)']) q;
SELECT pg_temp.ok((SELECT count(*)=18 AND count(version)=5 AND bool_and((version IS NULL)=(submitted_at IS NULL)) AND bool_and(NOT has_draft) FROM portal.list_admin_forms('forms-admin') WHERE family_name LIKE 'Forms %'),'admin list');
SELECT pg_temp.ok((SELECT version=2 AND family_name='Forms one' AND child_name='Child one' FROM portal.list_admin_forms('forms-admin') WHERE child_id='62000000-0000-4000-8000-000000000001' AND form='health'),'latest version');
SELECT portal.save_form_draft('forms-b','62000000-0000-4000-8000-000000000002','faith','{}',0);
SELECT pg_temp.ok((SELECT has_draft AND version IS NULL FROM portal.list_admin_forms('forms-admin') WHERE child_id='62000000-0000-4000-8000-000000000002' AND form='faith'),'admin sees draft flag');
SELECT pg_temp.expect('42501',$q$SELECT * FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000099')$q$);
SELECT pg_temp.ok((SELECT count(*)=0 FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000003')),'empty child');

SELECT pg_temp.expect('42501',$q$SELECT portal.set_collector_id_seen('forms-admin','64000000-0000-4000-8000-000000000099',0,true)$q$);
SELECT pg_temp.expect('22023',format('SELECT portal.set_collector_id_seen(%L,%L,%L,%L)','forms-admin',s,i,v)) FROM (VALUES
  (:'collection_id',-1,true),(:'collection_id',2,true),(:'collection_id',NULL,true),(:'collection_id',0,NULL),
  (:'registration_id',0,true),(:'bad_list_id',0,true)) x(s,i,v);
SELECT portal.set_collector_id_seen('forms-admin',:'collection_id',1,true);
SELECT portal.set_collector_id_seen('forms-admin',:'collection_id',0,true);
SELECT portal.set_collector_id_seen('forms-admin',:'collection_id',0,true);
SELECT pg_temp.ok((SELECT id_seen_indexes=ARRAY[0,1] FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000001') WHERE submission_id=:'collection_id'),'ids seen');
SELECT portal.set_collector_id_seen('forms-admin',:'collection_id',0,false);
SELECT pg_temp.ok((SELECT count(*)=8
  AND bool_and(child_name='Child one' AND definition='{"v":"1"}' AND signer_active)
  AND bool_and((form='about')=(signed_name IS NULL))
  AND bool_and(CASE WHEN submission_id=:'collection_id' THEN id_seen_indexes=ARRAY[1] ELSE id_seen_indexes='{}' END)
  AND bool_and(submission_id<>:'first_id' OR (signed_name='A Parent' AND version=1 AND membership_id IS NOT NULL))
  FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000001')),'admin detail');
SELECT pg_temp.ok((SELECT (array_agg(answers ORDER BY n))[1]='{"web":"no"}' FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000001') WITH ORDINALITY r(submission_id,form,version,membership_id,signer_active,child_name,definition,answers,signed_name,submitted_at,id_seen_indexes,privacy_url,terms_url,n)),'newest first');

SELECT portal.set_forms_gate('forms-admin',true,'https://example.test/privacy-2','https://example.test/terms-2');
SELECT pg_temp.submit('forms-b','62000000-0000-4000-8000-000000000001','photos','{}','B Parent',0,'63000000-0000-4000-8000-000000000013') AS later_id \gset
SELECT pg_temp.ok((SELECT bool_and(CASE WHEN submission_id=:'later_id' THEN privacy_url='https://example.test/privacy-2' AND terms_url='https://example.test/terms-2'
  ELSE privacy_url='https://example.test/privacy' AND terms_url='https://example.test/terms' END) FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000001')),'links in force kept with each signature');

RESET ROLE;
-- One row per successful admin read, ID change and settings change; refusals leave none.
SELECT pg_temp.ok((SELECT count(*) FILTER (WHERE action='read_child_forms' AND child_id='62000000-0000-4000-8000-000000000001')=4
  AND count(*) FILTER (WHERE action='read_child_forms' AND child_id='62000000-0000-4000-8000-000000000003')=1
  AND count(*) FILTER (WHERE action='forms_opened' AND child_id IS NULL AND privacy_url='https://example.test/privacy' AND terms_url='https://example.test/terms')=2
  AND count(*) FILTER (WHERE action='forms_closed' AND child_id IS NULL)=2
  AND count(*) FILTER (WHERE action='id_seen' AND submission_id=:'collection_id' AND collector_index IS NOT NULL)=3 AND count(*) FILTER (WHERE action='id_unseen' AND submission_id=:'collection_id' AND collector_index=0)=1
  AND count(*) FILTER (WHERE action='forms_opened' AND privacy_url='https://example.test/privacy-2')=1
  AND count(*)=14 FROM portal.form_access_log),'access log');
SELECT pg_temp.expect('55000',q) FROM unnest(ARRAY[
  $q$UPDATE portal.form_submissions SET signed_name='x'$q$,
  'DELETE FROM portal.form_submissions',
  'TRUNCATE portal.form_submissions CASCADE']) q;
-- Table constraints hold without the functions.
SELECT pg_temp.expect('23514',format('INSERT INTO portal.form_submissions(child_id,family_id,form,version,membership_id,membership_generation,revision,child_name,definition,answers,privacy_url,terms_url,signed_name,request_id) SELECT child_id,family_id,%L,99,membership_id,0,1,child_name,definition,answers,privacy_url,terms_url,%L,gen_random_uuid() FROM portal.form_submissions LIMIT 1',f,n))
  FROM (VALUES ('about','Name'),('health',NULL),('health',' Name '),('bogus','Name')) v(f,n);
SELECT pg_temp.expect('23503',$q$INSERT INTO portal.form_drafts(child_id,family_id,form,membership_id,membership_generation,answers,revision) SELECT '62000000-0000-4000-8000-000000000001','61000000-0000-4000-8000-000000000002','health',id,0,'{}',1 FROM portal.memberships WHERE subject='forms-other'$q$);
SELECT pg_temp.expect('23514',$q$UPDATE portal.form_settings SET open=true,privacy_url=NULL$q$);

-- Re-invited parent: a draft from the earlier generation does not come back.
SET LOCAL ROLE forms_runtime_test;
SELECT portal.save_form_draft('forms-back','62000000-0000-4000-8000-000000000001','registration','{"old":true}',0);
SELECT pg_temp.submit('forms-back','62000000-0000-4000-8000-000000000001','faith','{}','Back Parent',0,'63000000-0000-4000-8000-000000000011');
SELECT portal.save_form_draft('forms-back','62000000-0000-4000-8000-000000000001','registration','{"old":true}',1);
RESET ROLE;
SELECT portal.revoke_membership('forms-admin',(SELECT id FROM portal.memberships WHERE subject='forms-back'));
SELECT pg_temp.ok(NOT EXISTS(SELECT 1 FROM portal.form_drafts d JOIN portal.memberships m ON m.id=d.membership_id WHERE m.subject='forms-back'),'removed parent draft kept');
SELECT pg_temp.ok(EXISTS(SELECT 1 FROM portal.form_drafts d JOIN portal.memberships m ON m.id=d.membership_id WHERE m.subject='forms-b'),'another parent draft lost');
SELECT pg_temp.ok(EXISTS(SELECT 1 FROM portal.form_submissions s JOIN portal.memberships m ON m.id=s.membership_id WHERE m.subject='forms-back'),'signed form lost');
SET LOCAL ROLE forms_runtime_test;
SELECT pg_temp.expect('42501',q) FROM unnest(ARRAY[
  $q$SELECT * FROM portal.forms_gate('forms-back')$q$,
  $q$SELECT * FROM portal.list_parent_forms('forms-back')$q$,
  $q$SELECT * FROM portal.read_parent_form('forms-back','62000000-0000-4000-8000-000000000001','registration')$q$,
  $q$SELECT portal.save_form_draft('forms-back','62000000-0000-4000-8000-000000000001','registration','{}',2)$q$,
  $q$SELECT pg_temp.submit('forms-back','62000000-0000-4000-8000-000000000001','faith','{}','Back Parent',0,'63000000-0000-4000-8000-000000000012')$q$,
  $q$SELECT pg_temp.submit('forms-back','62000000-0000-4000-8000-000000000001','faith','{}','Back Parent',0,'63000000-0000-4000-8000-000000000011')$q$]) q;
SELECT pg_temp.ok((SELECT NOT has_draft FROM portal.list_admin_forms('forms-admin') WHERE child_id='62000000-0000-4000-8000-000000000001' AND form='registration'),'revoked draft flagged');
SELECT pg_temp.ok((SELECT NOT signer_active FROM portal.read_admin_child_forms('forms-admin','62000000-0000-4000-8000-000000000001') WHERE form='faith'),'signer inactive');
RESET ROLE;
SELECT portal.issue_invitation('forms-admin','61000000-0000-4000-8000-000000000001','back@example.invalid',decode(repeat('d1',32),'hex'),now()+interval '1 day');
SELECT portal.accept_invitation('forms-back','back@example.invalid',decode(repeat('d1',32),'hex'));
SET LOCAL ROLE forms_runtime_test;
SELECT pg_temp.ok((SELECT draft_revision=0 AND draft_answers IS NULL FROM portal.read_parent_form('forms-back','62000000-0000-4000-8000-000000000001','registration')),'old draft inherited');
SELECT pg_temp.ok((SELECT draft_updated_at IS NULL FROM portal.list_parent_forms('forms-back') WHERE child_id='62000000-0000-4000-8000-000000000001' AND form='registration'),'old draft listed');
SELECT pg_temp.ok((SELECT NOT has_draft FROM portal.list_admin_forms('forms-admin') WHERE child_id='62000000-0000-4000-8000-000000000001' AND form='registration'),'old draft flagged');
SELECT pg_temp.expect('40001',$q$SELECT portal.save_form_draft('forms-back','62000000-0000-4000-8000-000000000001','registration','{}',2)$q$);
SELECT pg_temp.expect('40001',$q$SELECT pg_temp.submit('forms-back','62000000-0000-4000-8000-000000000001','registration','{}','Back Parent',2,'63000000-0000-4000-8000-000000000012')$q$);
SELECT pg_temp.ok(portal.save_form_draft('forms-back','62000000-0000-4000-8000-000000000001','registration','{"new":true}',0)=1,'restart revision');
SELECT pg_temp.ok((SELECT draft_answers='{"new":true}' FROM portal.read_parent_form('forms-back','62000000-0000-4000-8000-000000000001','registration')),'new draft');
-- One parent can sign a form 50 times. The other parent is not affected.
SELECT count(pg_temp.submit('forms-other','62000000-0000-4000-8000-000000000003','faith','{}','Other Parent',n,gen_random_uuid()::text)) FROM generate_series(0,49) n;
SELECT pg_temp.expect('22023',$q$SELECT pg_temp.submit('forms-other','62000000-0000-4000-8000-000000000003','faith','{}','Other Parent',50,gen_random_uuid()::text)$q$);
SELECT pg_temp.submit('forms-other','62000000-0000-4000-8000-000000000003','photos','{}','Other Parent',0,gen_random_uuid()::text);
RESET ROLE;
ROLLBACK;
