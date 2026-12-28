import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canChange, createSaveQueue, displayRows, errorSummary, errorTarget, formsMissing, formStatus, initialValues, isSignedName,
  requiredFormCount, returnedCount, type SaveResult,
} from "../components/portal/forms/parent/logic";
import { familyForms, formKeys } from "./portal/forms/definition";

const none = { draft_updated_at: null, own_submitted_at: null, family_submitted_at: null };
const early = "2026-12-01T10:00:00.000Z";
const late = "2026-12-28T23:30:00.000Z";

test("status is stated in words", () => {
  assert.equal(formStatus("health", none), "Not started");
  assert.equal(formStatus("health", { ...none, draft_updated_at: late }), "Draft saved");
  assert.equal(formStatus("health", { ...none, own_submitted_at: late, family_submitted_at: late }), "Signed on 28 December 2026");
  assert.equal(formStatus("about", { ...none, own_submitted_at: early, family_submitted_at: early }), "Sent on 1 December 2026");
  assert.equal(formStatus("health", { ...none, own_submitted_at: early, family_submitted_at: late }), "Signed on 1 December 2026");
  assert.equal(formStatus("health", { ...none, family_submitted_at: early }), "Returned by another parent on 1 December 2026");
  assert.equal(formStatus("health", { ...none, draft_updated_at: late, family_submitted_at: early }), "Draft saved");
  assert.equal(formStatus("health", { ...none, draft_updated_at: late, own_submitted_at: early }), "Signed on 1 December 2026. Change not sent yet");
});

test("Faith Moment is never counted", () => {
  const rows = formKeys.map((form) => ({ ...none, form, family_submitted_at: early }));
  assert.equal(requiredFormCount, 5);
  assert.equal(returnedCount(rows), 5);
  assert.equal(returnedCount(rows.filter((row) => row.form === "faith")), 0);
});

test("when closed, only signed photo and faith choices can change", () => {
  assert.equal(canChange("health", true, false), true);
  assert.equal(canChange("health", false, true), false);
  assert.equal(canChange("photos", false, false), false);
  assert.equal(canChange("photos", false, true), true);
  assert.equal(canChange("faith", false, true), true);
});

test("errors lead to the step and field that caused them", () => {
  const collection = familyForms.collection;
  assert.deepEqual(errorTarget(collection, "contacts.1.mobile"), { step: 0, path: "contacts.1.mobile" });
  assert.deepEqual(errorTarget(collection, "password"), { step: 1, path: "password" });
  assert.deepEqual(errorTarget(collection, "signedName"), { step: 2, path: "signedName" });
});

test("rows show the minimum and the child's name is prefilled once", () => {
  const contacts = familyForms.collection.sections[0].fields[0];
  assert.ok(contacts.kind === "rows");
  assert.equal(displayRows(contacts, undefined).length, 2);
  assert.equal(displayRows(contacts, [{ name: "A" }, {}, {}]).length, 3);
  assert.equal(initialValues(familyForms.registration, null, "Sam Test").childFullName, "Sam Test");
  assert.equal(initialValues(familyForms.registration, { childFullName: "Samuel Test" }, "Sam Test").childFullName, "Samuel Test");
  assert.deepEqual(initialValues(familyForms.health, null, "Sam Test"), {});
});

test("a signature needs a letter and no more than 120 characters", () => {
  for (const name of ["", "   ", "\u00a0\u00a0", "\u200b\u200b", "\u2060", "...", "-", "123", "a".repeat(121)]) {
    assert.equal(isSignedName(name), false, JSON.stringify(name));
  }
  for (const name of ["Zoë O'Brien", "李明", "  Al  ", "a".repeat(120)]) assert.equal(isSignedName(name), true, name);
});

test("a choice problem in the summary names its question", () => {
  assert.equal(errorSummary(familyForms.photos, "photoWebsite", "Choose Yes or No."), "Used on the Goldleaf website: Choose Yes or No.");
  assert.equal(errorSummary(familyForms.health, "gpName", "Enter the GP name."), "Enter the GP name.");
  assert.equal(errorSummary(familyForms.health, "signedName", "Type your full name"), "Type your full name");
});

/** A draft store that answers like the save action: a resend of what is stored succeeds. */
function server() {
  const state = { revision: 4, draft: "", sent: [] as string[], active: 0, drop: "" as "" | "after" | "before" };
  const save = async (answers: object, expected: string): Promise<SaveResult> => {
    assert.equal(state.active++, 0, "saves overlap");
    await Promise.resolve();
    state.active--;
    const json = JSON.stringify(answers);
    state.sent.push(`${expected}:${json}`);
    const drop = state.drop;
    state.drop = "";
    if (drop === "before") throw new Error("offline");
    if (Number(expected) !== state.revision) {
      return state.draft === json
        ? { ok: true, revision: String(state.revision) }
        : { ok: false, reason: "stale", message: "stale" };
    }
    state.revision++;
    state.draft = json;
    if (drop === "after") throw new Error("reply lost");
    return { ok: true, revision: String(state.revision) };
  };
  return { state, save };
}

const report = () => undefined;

test("saves run one at a time and pass the revision on", async () => {
  const { state, save } = server();
  const queue = createSaveQueue({}, "4");
  await Promise.all([queue.flush(() => ({ a: "1" }), save, report), queue.flush(() => ({ a: "2" }), save, report)]);
  assert.deepEqual(state.sent, ['4:{"a":"1"}', '5:{"a":"2"}']);
});

test("nothing is sent when nothing changed, or after finishing", async () => {
  const { state, save } = server();
  const queue = createSaveQueue({ a: "1" }, "4");
  await queue.flush(() => ({ a: "1" }), save, report);
  queue.finish();
  await queue.flush(() => ({ a: "2" }), save, report);
  assert.deepEqual(state.sent, []);
});

for (const drop of ["after", "before"] as const) {
  test(`a save lost ${drop} it landed is sent again before newer typing`, async () => {
    const { state, save } = server();
    const queue = createSaveQueue({}, "4");
    state.drop = drop;
    assert.equal(await queue.flush(() => ({ a: "1" }), save, report), "failed");
    assert.equal(queue.pending(), true);
    assert.equal(await queue.flush(() => ({ a: "12" }), save, report), null);
    assert.deepEqual(state.sent, ['4:{"a":"1"}', '4:{"a":"1"}', '5:{"a":"12"}']);
    assert.equal(state.draft, '{"a":"12"}');
    assert.equal(queue.revision(), "6");
    assert.equal(queue.pending(), false);
  });
}

test("another tab's work is never written over", async () => {
  const { state, save } = server();
  const queue = createSaveQueue({}, "3");
  assert.equal(await queue.flush(() => ({ a: "1" }), save, report), "stale");
  await queue.flush(() => ({ a: "2" }), save, report);
  assert.equal(state.sent.length, 1);
  assert.equal(queue.pending(), false);
});

test("a closed reply keeps the typing and is reported", async () => {
  const queue = createSaveQueue({}, "4");
  const closed = async (): Promise<SaveResult> => ({ ok: false, reason: "closed", message: "closed" });
  assert.equal(await queue.flush(() => ({ a: "1" }), closed, report), "closed");
  assert.equal(queue.revision(), "4");
});

test("only a missing function or grant hides the forms", () => {
  assert.equal(formsMissing({ code: "42883" }), true);
  assert.equal(formsMissing({ code: "42501", message: "permission denied for function forms_gate" }), true);
  assert.equal(formsMissing({ code: "42501", message: "not an active parent" }), false);
  assert.equal(formsMissing({ code: "08006" }), false);
  assert.equal(formsMissing(new Error("fetch failed")), false);
});
