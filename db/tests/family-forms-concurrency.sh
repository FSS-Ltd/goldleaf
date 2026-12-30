#!/bin/sh
set -eu
host=${1:?pass disposable PostgreSQL host or socket}
database=${2:?pass disposable database}
port=${PGPORT:-55439}
tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT
psql_test() { psql -X -qAt -v ON_ERROR_STOP=1 -h "$host" -p "$port" -d "$database" "$@"; }
wait_for() {
  attempts=0
  while ! "$@"; do
    attempts=$((attempts + 1))
    if [ "$attempts" -ge 100 ]; then echo 'Timed out waiting for family forms overlap' >&2; exit 1; fi
    sleep 0.1
  done
}
is_waiting() { [ "$(psql_test -c "SELECT count(*) FROM pg_stat_activity WHERE application_name='forms-competitor' AND wait_event_type='Lock'")" = 1 ]; }
# Runs $1 in an open transaction, starts $2 against it, then commits once $2 is blocked.
overlap() {
  rm -f "$tmp_dir/input"
  mkfifo "$tmp_dir/input"
  psql_test <"$tmp_dir/input" >"$tmp_dir/first" 2>&1 &
  first=$!
  exec 3>"$tmp_dir/input"
  printf '%s\n' 'BEGIN;' "$1" '\echo first_locked' >&3
  wait_for grep -q first_locked "$tmp_dir/first"
  PGAPPNAME=forms-competitor psql_test -c "$2" >"$tmp_dir/second" 2>&1 &
  second=$!
  wait_for is_waiting
  printf '%s\n' 'COMMIT;' '\q' >&3
  exec 3>&-
  wait "$first"
  second_status=0
  wait "$second" || second_status=$?
}
child='72000000-0000-4000-8000-000000000001'
family='71000000-0000-4000-8000-000000000001'
submit() { printf "SELECT portal.submit_form('forms-race-%s','$child','%s','{}','{}','Parent',0,'%s');" "$1" "$2" "$3"; }
remove() { printf "SELECT portal.revoke_membership_checked('forms-race-admin',(SELECT id FROM portal.memberships WHERE subject='forms-race-%s'),'parent','$family',0);" "$1"; }
signed_by() { psql_test -c "SELECT count(*) FROM portal.form_submissions s JOIN portal.memberships m ON m.id=s.membership_id WHERE m.subject='forms-race-$1' AND s.form='$2'"; }
psql_test <<SQL >/dev/null
INSERT INTO portal.memberships(subject,role) VALUES ('forms-race-admin','admin');
SELECT portal.create_family('forms-race-admin','Forms race','$family');
SELECT portal.create_child('forms-race-admin','$family','Child','$child');
INSERT INTO portal.memberships(subject,role,family_id) VALUES ('forms-race-a','parent','$family'),('forms-race-b','parent','$family');
SELECT portal.set_forms_gate('forms-race-admin',true,'https://example.test/privacy','https://example.test/terms');
SQL

# Two parents adding the same child at once make one record.
psql_test -c "INSERT INTO portal.memberships(subject,role,family_id) VALUES ('forms-race-e','parent','$family'),('forms-race-f','parent','$family')" >/dev/null
add() { printf "SELECT portal.add_own_child('forms-race-%s','$family','%s');" "$1" "$2"; }
overlap "$(add e 'New Child')" "$(add f 'new  child')"
[ "$second_status" = 0 ]
[ "$(head -1 "$tmp_dir/first")" = "$(head -1 "$tmp_dir/second")" ]
[ "$(psql_test -c "SELECT count(*) FROM portal.children WHERE family_id='$family' AND lower(display_name)='new child'")" = 1 ]

# Two parents giving different children the same name leave one of each.
named() { psql_test -c "SELECT id FROM portal.children WHERE family_id='$family' AND lower(display_name)='$1'"; }
psql_test -c "$(add e 'Other Child')" >/dev/null
rename() { printf "SELECT portal.rename_child('forms-race-%s','%s','Same Name');" "$1" "$2"; }
overlap "$(rename e "$(named 'new child')")" "$(rename f "$(named 'other child')")"
[ "$second_status" != 0 ]
grep -q 'name already used' "$tmp_dir/second"

# An outsider is refused at once, without waiting for the family lock.
rm -f "$tmp_dir/input"
mkfifo "$tmp_dir/input"
psql_test <"$tmp_dir/input" >"$tmp_dir/first" 2>&1 &
holder=$!
exec 3>"$tmp_dir/input"
printf '%s\n' 'BEGIN;' "SELECT 1 FROM portal.families WHERE id='$family' FOR UPDATE;" '\echo first_locked' >&3
wait_for grep -q first_locked "$tmp_dir/first"
if PGOPTIONS='-c lock_timeout=1s' psql_test -c "$(add nobody 'Outsider Child')" >"$tmp_dir/second" 2>&1; then echo 'Outsider added a child' >&2; exit 1; fi
grep -q 'not authorised' "$tmp_dir/second"
printf '%s\n' 'COMMIT;' '\q' >&3
exec 3>&-
wait "$holder"

# Removal and adding wait for each other, and a removed parent is refused.
overlap "$(remove e)" "$(add e 'Late Child')"
[ "$second_status" != 0 ]
grep -q 'not authorised' "$tmp_dir/second"
psql_test -c "INSERT INTO portal.memberships(subject,role,family_id) VALUES ('forms-race-g','parent','$family')" >/dev/null
overlap "$(remove g)" "$(rename g "$(named 'other child')")"
[ "$second_status" != 0 ]
grep -q 'not authorised' "$tmp_dir/second"
overlap "$(add f 'Last Child')" "$(remove f)"
[ "$second_status" = 0 ]
grep -qx t "$tmp_dir/second"

overlap "$(submit a health 73000000-0000-4000-8000-000000000001)" "$(submit b health 73000000-0000-4000-8000-000000000002)"
[ "$second_status" = 0 ]
[ "$(psql_test -c "SELECT string_agg(m.subject||':'||s.version,',' ORDER BY s.version) FROM portal.form_submissions s JOIN portal.memberships m ON m.id=s.membership_id WHERE s.child_id='$child' AND s.form='health'")" = 'forms-race-a:1,forms-race-b:2' ]

# A double submit of one request returns one record.
overlap "$(submit a registration 73000000-0000-4000-8000-000000000003)" "$(submit a registration 73000000-0000-4000-8000-000000000003)"
[ "$second_status" = 0 ]
[ "$(head -1 "$tmp_dir/first")" = "$(head -1 "$tmp_dir/second")" ]
[ "$(signed_by a registration)" = 1 ]

# A late save cannot bring back a draft that has just been signed.
draft() { printf "SELECT portal.save_form_draft('forms-race-%s','$child','%s','{}',%s);" "$1" "$2" "$3"; }
psql_test -c "$(draft a collection 0)" >/dev/null
overlap "$(submit a collection 73000000-0000-4000-8000-000000000009 | sed "s/'Parent',0/'Parent',1/")" "$(draft a collection 1)"
[ "$second_status" != 0 ]
grep -q 'draft changed' "$tmp_dir/second"
[ "$(psql_test -c "SELECT count(*) FROM portal.form_drafts WHERE child_id='$child' AND form='collection'")" = 0 ]

# Removal first: the waiting submission is refused.
overlap "$(remove b)" "$(submit b about 73000000-0000-4000-8000-000000000004 | sed "s/'Parent'/NULL/")"
[ "$second_status" != 0 ]
grep -q 'not authorised' "$tmp_dir/second"
[ "$(signed_by b about)" = 0 ]

# Submission first: removal waits for it, and nothing is signed after removal.
overlap "$(submit a faith 73000000-0000-4000-8000-000000000005)" "$(remove a)"
[ "$second_status" = 0 ]
grep -qx t "$tmp_dir/second"
[ "$(signed_by a faith)" = 1 ]
if psql_test -c "$(submit a faith 73000000-0000-4000-8000-000000000006)" >"$tmp_dir/second" 2>&1; then echo 'Removed parent submitted' >&2; exit 1; fi
grep -q 'not authorised' "$tmp_dir/second"
[ "$(psql_test -c "SELECT count(*) FROM portal.form_submissions s JOIN portal.memberships m ON m.id=s.membership_id WHERE s.submitted_at > m.revoked_at")" = 0 ]

# Closing the forms waits for a save in flight.
psql_test -c "INSERT INTO portal.memberships(subject,role,family_id) VALUES ('forms-race-d','parent','$family')"
overlap "$(draft d health 0)" "SELECT portal.set_forms_gate('forms-race-admin',false,NULL,NULL);"
[ "$second_status" = 0 ]
psql_test -c "SELECT portal.set_forms_gate('forms-race-admin',true,'https://example.test/privacy','https://example.test/terms')" >/dev/null

# Closing the forms waits for a submission in flight, then refuses the next one.
psql_test -c "INSERT INTO portal.memberships(subject,role,family_id) VALUES ('forms-race-c','parent','$family')"
overlap "$(submit c health 73000000-0000-4000-8000-000000000007)" "SELECT portal.set_forms_gate('forms-race-admin',false,NULL,NULL);"
[ "$second_status" = 0 ]
if psql_test -c "$(submit c registration 73000000-0000-4000-8000-000000000008)" >"$tmp_dir/second" 2>&1; then echo 'Closed forms accepted' >&2; exit 1; fi
grep -q 'forms closed' "$tmp_dir/second"
printf '%s\n' 'family forms concurrency passed'
