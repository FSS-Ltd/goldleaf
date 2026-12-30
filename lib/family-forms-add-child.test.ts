import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AddChildOutcome } from "../components/portal/forms/parent/AddChild";
import { FormList, type ListRow } from "../components/portal/forms/parent/FormList";
import { FormsCard } from "../components/portal/forms/parent/FormsCard";
import { aboutName, childMessages, childReason, type ChildReason } from "../components/portal/forms/parent/logic";
import { ChildSelector } from "../components/portal/learning/ChildSelector";
import { formKeys } from "./portal/forms/definition";
import { ownChildInput, ownChildName } from "./portal/learning-schemas";
import { onPhoneTabs } from "./portal/role-links";

const rows: ListRow[] = formKeys.map((form) => ({
  child_id: "child-1", child_name: "Sam Test", form,
  draft_updated_at: null, own_submitted_at: null, family_submitted_at: null,
}));
const add = {
  action: async () => null,
  actor: { userId: "user", authSessionId: "session" },
  families: [{ id: "family-1", name: "One" }],
};
const card = (props: Parameters<typeof FormsCard>[0]) => renderToStaticMarkup(createElement(FormsCard, props));
const list = (props: Parameters<typeof FormList>[0]) => renderToStaticMarkup(createElement(FormList, props));
const filled = (html: string) => (html.match(/btn-primary|bg-\[#06451d\] px-6/g) ?? []).length;

test("the home card asks a parent with no child to add one, only while forms are open", () => {
  const html = card({ open: true, rows: [], noChild: true });
  assert.match(html, /There are six forms to fill in, one of them optional\./);
  assert.match(html, /href="\/parent\/forms"[^>]*>Add your child/);
  assert.equal(card({ open: false, rows: [], noChild: true }), "");
});

test("a failed forms list is not read as no child", () => {
  assert.equal(card({ open: true, rows: [], noChild: false }), "");
});

test("no child and open: one panel with a labelled name field", () => {
  const html = list({ open: true, rows: [], add });
  assert.match(html, /<h2[^>]*>Add your child<\/h2>/);
  assert.match(html, /<label for="child-name"[^>]*>Child’s full name<\/label>/);
  assert.match(html, /autoComplete="off"/i);
  assert.match(html, /maxLength="120"/i);
  assert.match(html, /<input type="hidden" name="familyId" value="family-1"\/>/);
  assert.match(html, /Add child and start forms/);
  assert.match(html, /Next come six forms, one of them optional\. Your answers save as you go\./);
  assert.doesNotMatch(html, /Goldleaf needs to add your child/);
  assert.equal(filled(html), 1);
});

test("a parent in two families chooses one", () => {
  const html = list({ open: true, rows: [], add: { ...add, families: [...add.families, { id: "family-2", name: null }] } });
  assert.match(html, /Which family is your child in\?/);
  assert.match(html, /<option value="family-2">Family 2<\/option>/);
});

test("no child when closed or unreachable is unchanged", () => {
  assert.match(list({ open: false, rows: [], add }), /Goldleaf needs to add your child/);
  assert.doesNotMatch(list({ open: false, rows: [], add }), /<form/);
  assert.match(list({ open: null, rows: [], add }), /Forms are not available right now/);
  assert.doesNotMatch(list({ open: null, rows: [], add }), /<form/);
});

test("with children, adding another is a closed disclosure and the only filled button stays on the list", () => {
  const html = list({ open: true, rows, add });
  assert.match(html, /<details[^>]*><summary[^>]*>Add another child<\/summary>/);
  assert.doesNotMatch(html, /<details[^>]* open/);
  assert.match(html, /Only add a child who is not listed above\./);
  assert.match(html, /class="btn btn-ghost"[^>]*>Add child</);
  assert.match(html, /id="pack-child-1" tabindex="-1"/i);
  assert.equal(filled(html), 1);
  assert.doesNotMatch(list({ open: false, rows, add }), /Add another child/);
});

test("each refusal has its own message", () => {
  const cases = [
    [{ code: "55000" }, "closed"],
    [{ code: "22023" }, "invalid"],
    [{ code: "54000" }, "limit"],
    [{ code: "23505" }, "taken"],
    [{ code: "42501", message: "not authorised" }, "access"],
    [{ code: "42501", message: "permission denied for function add_own_child" }, "missing"],
    [{ code: "42883" }, "missing"],
    [{ code: "08006" }, "failed"],
    [new Error("offline"), "failed"],
    [null, "failed"],
  ] as const;
  for (const [error, reason] of cases) assert.equal(childReason(error), reason);
  assert.equal(new Set(Object.values(childMessages)).size, 7);
  assert.match(childMessages.missing, /message/);
  assert.deepEqual((Object.keys(childMessages) as ChildReason[]).filter(aboutName), ["invalid", "taken"]);
});

test("the home card lists each child once there is more than one", () => {
  const second = rows.map((row) => ({ ...row, child_id: "child-2", child_name: "Rosie Test", family_submitted_at: "2026-12-01T10:00:00Z" }));
  const html = card({ open: true, rows: [...rows, ...second] });
  assert.equal(html.match(/<li/g)?.length, 2);
  assert.match(html, />Sam Test<\/span><span[^>]*>5 to return</);
  assert.match(html, />Rosie Test<\/span><span[^>]*>All returned</);
  assert.match(card({ open: true, rows }), /5 forms still to return\./);
  assert.doesNotMatch(card({ open: true, rows }), /<li/);
});

test("a name needs a letter in any script", () => {
  const ok = (name: string) => ownChildInput.safeParse({ familyId: "10000000-0000-4000-8000-000000000001", name }).success;
  for (const name of ["Ольга", "Zoë", " 李明 "]) assert.equal(ok(name), true, name);
  for (const name of ["", "   ", "\u200b\u200b", "\u2060", "123", "a".repeat(121)]) assert.equal(ok(name), false, JSON.stringify(name));
});

test("each failure is shown where it belongs", () => {
  const show = (reason: ChildReason) => renderToStaticMarkup(createElement(AddChildOutcome, {
    error: { ok: false, reason, message: childMessages[reason] }, first: true, pending: false,
  }));
  assert.doesNotMatch(show("invalid"), /full name|parent\/messages/);
  for (const reason of ["access", "failed"] as const) {
    assert.match(show(reason), /<p role="alert"[^>]*>We could not.*<button/);
    assert.doesNotMatch(show(reason), /parent\/messages/);
  }
  for (const reason of ["closed", "limit", "missing"] as const) {
    assert.doesNotMatch(show(reason), /<button/);
    assert.match(show(reason), /class="btn btn-primary[^>]*href="\/parent\/messages"|href="\/parent\/messages"[^>]*>Send Goldleaf a message/);
  }
});

test("parents get a Forms phone tab, admins keep it under More", () => {
  assert.equal(onPhoneTabs("parent", "forms"), true);
  assert.equal(onPhoneTabs("admin", "forms"), false);
  assert.equal(onPhoneTabs("admin", "messages"), true);
  assert.equal(onPhoneTabs("parent", "settings"), false);
});

const rename = { action: async () => null, actor: add.actor };

test("each child's name can be changed from its pack, open or closed", () => {
  const second = rows.map((row) => ({ ...row, child_id: "child-2", child_name: "Rosie Test" }));
  for (const open of [true, false]) {
    const html = list({ open, rows: [...rows, ...second], add, rename });
    assert.equal(html.match(/<summary[^>]*>Change name<span class="sr-only"> for /g)?.length, 2);
    assert.match(html, /<label for="child-name-child-2"[^>]*>Child’s full name<\/label>/);
    assert.match(html, /name="childId" value="child-2"/);
    assert.match(html, /<input[^>]*id="child-name-child-2"[^>]*value="Rosie Test"/);
  }
  assert.equal(filled(list({ open: true, rows, add, rename })), 1);
  assert.doesNotMatch(list({ open: true, rows, add }), /Change name/);
});

test("a new name follows the same rule as a new child's", () => {
  const ok = (name: string) => ownChildName.safeParse({ childId: "10000000-0000-4000-8000-000000000001", name }).success;
  assert.equal(ok(" Zoë "), true);
  for (const name of ["", "123", "a".repeat(121)]) assert.equal(ok(name), false);
});

test("pages with no child lead to the forms page, where one is added", () => {
  const html = renderToStaticMarkup(createElement(ChildSelector, { options: [] }));
  assert.match(html, /<a[^>]*href="\/parent\/forms"[^>]*>Go to family forms<\/a>/);
});

test("the forms page passes both actions, and each checks for a parent", () => {
  const source = (name: string) => readFileSync(new URL(`../app/(portal)/(provider)/parent/forms/${name}`, import.meta.url), "utf8");
  assert.match(source("page.tsx"), /action: addChild,[^]*rename=\{\{ action: changeChildName, actor \}\}/);
  assert.match(source("actions.ts"), /function childAction[^]*requireActionActor\([^]*?"parent"\)/);
  for (const name of ["addChild", "changeChildName"]) assert.match(source("actions.ts"), new RegExp(`function ${name}\\([^}]*return childAction\\(form,`));
});
