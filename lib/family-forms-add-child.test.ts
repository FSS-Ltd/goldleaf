import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FormList, type ListRow } from "../components/portal/forms/parent/FormList";
import { FormsCard } from "../components/portal/forms/parent/FormsCard";
import { addChildMessages, addChildReason } from "../components/portal/forms/parent/logic";
import { formKeys } from "./portal/forms/definition";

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
  assert.match(html, /Add your child, then fill in the forms Goldleaf needs\./);
  assert.match(html, /href="\/parent\/forms"[^>]*>Fill in your forms/);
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
  assert.match(html, /id="pack-child-1" tabindex="-1"/i);
  assert.equal(filled(html), 1);
  assert.doesNotMatch(list({ open: false, rows, add }), /Add another child/);
});

test("each refusal has its own message", () => {
  const cases = [
    [{ code: "55000" }, "closed"],
    [{ code: "22023" }, "invalid"],
    [{ code: "54000" }, "limit"],
    [{ code: "42501", message: "not authorised" }, "access"],
    [{ code: "42501", message: "permission denied for function add_own_child" }, "missing"],
    [{ code: "42883" }, "missing"],
    [{ code: "08006" }, "failed"],
    [new Error("offline"), "failed"],
    [null, "failed"],
  ] as const;
  for (const [error, reason] of cases) assert.equal(addChildReason(error), reason);
  assert.equal(new Set(Object.values(addChildMessages)).size, 6);
  assert.match(addChildMessages.missing, /message/);
});
