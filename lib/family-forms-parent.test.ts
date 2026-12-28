import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canChange, displayRows, errorSummary, errorTarget, formStatus, initialValues, isSignedName, requiredFormCount, returnedCount,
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
