import assert from "node:assert/strict";
import { test } from "node:test";
import {
  afterSending, canChange, createSaveQueue, formsDueLine, requiredLeft, toReturn, nextAction, saveNote, displayRows, errorSummary, errorTarget, formsMissing, formStatus, initialValues, isSignedName,
  requiredFormCount, returnedCount, type SaveResult,
} from "../components/portal/forms/parent/logic";
import { familyForms, formKeys } from "./portal/forms/definition";

const none = { draft_updated_at: null, own_submitted_at: null, family_submitted_at: null };
const early = "2026-12-01T10:00:00.000Z";
const late = "2026-12-28T23:30:00.000Z";

test("status is stated in words", () => {
  assert.equal(formStatus("health", none), "Not started");
  assert.equal(formStatus("health", { ...none, draft_updated_at: late }), "Draft saved");
  assert.equal(formStatus("health", { ...none, own_submitted_at: late, family_submitted_at: late }), "Signed 28 Dec");
  assert.equal(formStatus("about", { ...none, own_submitted_at: early, family_submitted_at: early }), "Sent 1 Dec");
  assert.equal(formStatus("health", { ...none, own_submitted_at: early, family_submitted_at: late }), "Signed 1 Dec");
  assert.equal(formStatus("health", { ...none, family_submitted_at: early }), "Returned by another parent on 1 Dec");
  assert.equal(formStatus("health", { ...none, draft_updated_at: late, family_submitted_at: early }), "Draft saved");
  assert.equal(formStatus("health", { ...none, draft_updated_at: late, own_submitted_at: early }), "Signed 1 Dec. Change not sent yet");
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

test("the bar says what is true about the draft", () => {
  const base = { saving: false, unsaved: false, savedAt: null, open: true, agreed: true };
  assert.equal(saveNote(base), "Saves as you go");
  assert.equal(saveNote({ ...base, agreed: false, savedAt: new Date(early) }), "Nothing is kept until you agree");
  assert.equal(saveNote({ ...base, open: false }), "");
  assert.equal(saveNote({ ...base, unsaved: true, savedAt: new Date(early) }), "Not saved yet");
  assert.equal(saveNote({ ...base, saving: true, unsaved: true }), "Saving…");
  assert.equal(saveNote({ ...base, savedAt: new Date("2026-07-01T13:32:00Z") }), "Saved at 14:32");
});

test("leaving is only safe when the server holds what is on screen", async () => {
  const { state, save } = server();
  const queue = createSaveQueue({}, "4");
  state.drop = "after";
  await queue.flush(() => ({ a: "1" }), save, report);
  assert.equal(queue.holds({ a: "1" }), false);
  assert.equal(queue.holds({}), false);
  await queue.flush(() => ({ a: "1" }), save, report);
  assert.equal(queue.holds({ a: "1" }), true);
  queue.finish();
  assert.equal(queue.holds({ a: "2" }), false);
});

const childRows = (child: string, returned: string[] = [], drafts: string[] = []) =>
  formKeys.map((form) => ({
    ...none, child_id: child, form,
    family_submitted_at: returned.includes(form) ? early : null,
    draft_updated_at: drafts.includes(form) ? late : null,
  }));

test("the list offers a draft first, then the first required form not returned", () => {
  const pick = (rows: ReturnType<typeof childRows>) => {
    const row = nextAction(rows);
    return row && `${row.child_id}:${row.form}`;
  };
  assert.equal(pick([...childRows("a", ["registration"]), ...childRows("b", [], ["health"])]), "b:health");
  assert.equal(pick(childRows("a", ["registration"])), "a:collection");
  assert.equal(pick(childRows("a", formKeys.filter((key) => key !== "faith"))), null);
  assert.equal(pick([]), null);
});

test("after sending, offer the next form for that child", () => {
  const rows = [...childRows("a", ["registration"]), ...childRows("b")];
  assert.deepEqual(afterSending(rows, "a", "collection"), { next: "health", left: 3, faith: true });
  assert.deepEqual(afterSending(childRows("a", ["registration", "health", "about"]), "a", "photos"), { next: "collection", left: 1, faith: true });
  const all = formKeys.filter((key) => key !== "faith");
  assert.deepEqual(afterSending(childRows("a", all), "a", "photos"), { next: null, left: 0, faith: true });
  assert.deepEqual(afterSending(childRows("a", [...all, "faith"]), "a", "photos"), { next: null, left: 0, faith: false });
  assert.equal(afterSending([], "a", "photos"), null);
});

test("the due date shows until that day ends in the UK", () => {
  const line = "Please return the five forms by Friday 1 January.";
  assert.equal(formsDueLine("2027-01-01", new Date("2027-01-01T23:59:59Z"), 1, 1), line);
  assert.equal(formsDueLine("2027-01-01", new Date("2027-01-02T00:00:00Z"), 1, 1), null);
  assert.equal(formsDueLine("2027-01-01", new Date("2026-12-28T12:00:00Z"), 0, 1), null);
  assert.match(formsDueLine("2027-01-01", new Date("2026-12-28T12:00:00Z"), 3, 2)!, /five forms for each child by Friday 1 January/);
  // In summer the UK day ends an hour before the UTC one.
  assert.ok(formsDueLine("2027-07-01", new Date("2027-07-01T22:59:59Z"), 1, 1));
  assert.equal(formsDueLine("2027-07-01", new Date("2027-07-01T23:00:00Z"), 1, 1), null);
});

test("forms left counts required forms for every child", () => {
  assert.equal(requiredLeft([...childRows("a", ["registration", "faith"]), ...childRows("b")]), 9);
  assert.equal(requiredLeft([]), 0);
});

test("the home card counts per child once there is more than one", () => {
  const named = (name: string, returned: string[] = []) => childRows(name, returned).map((row) => ({ ...row, child_name: name }));
  const five = formKeys.filter((key) => key !== "faith");
  assert.equal(toReturn(named("Rosie", ["registration"])), "4 forms still to return.");
  assert.equal(toReturn(named("Rosie", five.slice(1))), "1 form still to return.");
  assert.equal(toReturn([...named("Rosie", five.slice(2)), ...named("Samuel", ["registration"])]), "Rosie: 2 to return. Samuel: 4 to return.");
  assert.equal(toReturn([...named("Rosie", five), ...named("Samuel")]), "Rosie: all returned. Samuel: 5 to return.");
  assert.equal(toReturn(named("Rosie", five)), "All forms returned.");
});
