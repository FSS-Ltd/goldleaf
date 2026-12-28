import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { familyForms, formKeys, signatureConfirmation, type FormField, type FormKey } from "./portal/forms/definition";
import { ageFrom, displayAnswer, isVisible, parseDraft, parseSubmission } from "./portal/forms/answers";

const today = new Date("2026-12-28T12:00:00Z");
const fieldsOf = (key: FormKey): FormField[] => familyForms[key].sections.flatMap((section) => section.fields);
const field = (key: FormKey, id: string): FormField => fieldsOf(key).find((item) => item.id === id)!;
const adult = { name: "Test Adult", relationship: "Aunt", mobile: "07700 900000" };
const photoIds = ["photoRecord", "photoPortal", "photoGroup", "photoDisplay", "photoWebsite", "photoSocial", "photoPrint"];

const valid: Record<FormKey, Record<string, unknown>> = {
  registration: {
    childFullName: "Test Child",
    dateOfBirth: "2022-05-04",
    homeAddress: "1 Test Street",
    postcode: "TE1 1ST",
    parent1Name: "Test Parent",
    parent1Relationship: "Mother",
    parent1Mobile: "07700 900000",
    parent1Email: "parent@example.com",
    hasParent2: false,
    contactRestriction: false,
    sessionType: "Small group (church room)",
    days: ["Mon", "Wed"],
    startDate: "2027-01-04",
    startRequest: true,
    monthlyFee: "£433",
  },
  collection: { contacts: [adult, adult], collectors: [adult], password: "bluebell" },
  health: {
    agree: true,
    hasAllergies: false,
    immunisations: "Prefer not to say",
    toileting: "Toilet training",
    gpName: "Dr Test",
    gpSurgery: "Test Surgery, 2 Test Road",
    gpPhone: "01233 000000",
    firstAidConsent: true,
    emergencyConsent: false,
  },
  about: {},
  photos: Object.fromEntries(photoIds.map((id) => [id, false])),
  faith: { faithMoment: false },
};

const submit = (key: FormKey, extra: Record<string, unknown> = {}) =>
  parseSubmission(familyForms[key], { ...valid[key], ...extra }, today);
const errorsOf = (key: FormKey, extra: Record<string, unknown>) => {
  const result = submit(key, extra);
  assert.equal(result.ok, false);
  return result.ok ? {} : result.errors;
};
const answersOf = (key: FormKey, extra: Record<string, unknown> = {}) => {
  const result = submit(key, extra);
  assert.deepEqual(result.ok ? {} : result.errors, {});
  return result.ok ? result.answers : {};
};

test("field ids are unique and showIf points at an earlier field", () => {
  for (const key of formKeys) {
    const ids = fieldsOf(key).map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, key);
    fieldsOf(key).forEach((item, index) => {
      if (item.showIf) assert.ok(ids.slice(0, index).includes(item.showIf.field), `${key}.${item.id}`);
    });
  }
});

test("form flags and signature confirmation", () => {
  for (const key of formKeys) {
    assert.equal(familyForms[key].key, key);
    assert.equal(familyForms[key].signature, key !== "about");
    assert.equal(familyForms[key].optional, key === "faith");
  }
  assert.equal(signatureConfirmation(familyForms.registration), "I have parental responsibility for this child.");
  assert.equal(signatureConfirmation(familyForms.health), null);
  assert.ok(fieldsOf("about").every((item) => !item.required));
});

test("all seven photo consents exist and are required", () => {
  assert.deepEqual(fieldsOf("photos").map((item) => item.id), photoIds);
  assert.ok(fieldsOf("photos").every((item) => item.kind === "yesno" && item.required));
});

test("an empty object fails every form with required fields", () => {
  for (const key of formKeys) {
    assert.equal(parseSubmission(familyForms[key], {}, today).ok, key === "about", key);
  }
});

test("a full valid example passes for each form, including No consents", () => {
  for (const key of formKeys) answersOf(key);
  assert.equal(answersOf("faith").faithMoment, false);
  assert.equal(answersOf("health").emergencyConsent, false);
});

test("health details need agreement first, and nothing is saved without it", () => {
  assert.equal(familyForms.health.sections[0].fields.length, 1, "the agreement is a step of its own");
  assert.ok(errorsOf("health", { agree: false }).agree);
  assert.deepEqual(parseDraft(familyForms.health, { ...valid.health, agree: false }), {});
  assert.deepEqual(parseDraft(familyForms.health, valid.health), valid.health);
});

test("support needs wait for their own tick, and the rest of All About Me does not", () => {
  const typed = { family: "Gran", support: "Hearing aid" };
  assert.deepEqual(parseDraft(familyForms.about, typed), { family: "Gran" });
  assert.deepEqual(parseDraft(familyForms.about, { ...typed, agree: true }), { ...typed, agree: true });
  assert.ok(!("support" in answersOf("about", typed)));
  assert.equal(answersOf("about", { ...typed, agree: true }).support, "Hearing aid");
});

test("registration asks for the fee and an express request to start", () => {
  assert.deepEqual(Object.keys(errorsOf("registration", { startRequest: false, monthlyFee: "" })), ["startRequest", "monthlyFee"]);
});

test("hidden answers are dropped and not validated", () => {
  const answers = answersOf("registration", { parent2Email: "nonsense", contactDetails: "stale" });
  assert.ok(!("parent2Email" in answers) && !("contactDetails" in answers));
  assert.ok(!("allergies" in answersOf("health", { allergies: [{ allergy: "stale" }] })));
  assert.ok(errorsOf("registration", { contactRestriction: true }).contactDetails);
  assert.ok(errorsOf("health", { hasAllergies: true }).allergies);
  assert.equal(isVisible(field("health", "allergies"), { hasAllergies: true }), true);
  assert.equal(isVisible(field("health", "allergies"), {}), false);
});

test("unknown and prototype keys are not carried through", () => {
  const input: unknown = JSON.parse(
    '{"__proto__":{"polluted":true},"constructor":"x","nope":1,"contacts":[{"__proto__":{"a":1},"constructor":"x","name":"A"}]}',
  );
  const draft = parseDraft(familyForms.collection, input);
  assert.deepEqual(Object.keys(draft), ["contacts"]);
  assert.deepEqual(draft.contacts, [{ name: "A" }]);
  assert.equal(Object.getPrototypeOf(draft), Object.prototype);
});

test("drafts trim, cap rows and keep unfinished rows", () => {
  const draft = parseDraft(familyForms.collection, { password: "  oak  ", contacts: [adult, {}, adult, adult] });
  assert.equal(draft.password, "oak");
  assert.deepEqual(draft.contacts, [adult, {}, adult]);
  assert.deepEqual(parseDraft(familyForms.health, { agree: true, toileting: "", hasAllergies: null }), { agree: true });
});

test("over-length input and wrong shapes are rejected", () => {
  assert.throws(() => parseDraft(familyForms.about, { family: "a".repeat(2001) }));
  assert.throws(() => parseDraft(familyForms.collection, { password: "a".repeat(201) }));
  assert.throws(() => parseDraft(familyForms.collection, { contacts: [{ mobile: "1".repeat(41) }] }));
  assert.throws(() => parseDraft(familyForms.photos, { photoWebsite: "yes" }));
  assert.throws(() => parseDraft(familyForms.about, null));
  assert.ok(errorsOf("collection", { password: "a".repeat(201) }).password);
});

test("dates must be real, and a date of birth past and within 18 years", () => {
  for (const dateOfBirth of ["2026-02-30", "2027-01-01", "2026-12-28", "2008-12-28"]) {
    assert.ok(errorsOf("registration", { dateOfBirth }).dateOfBirth, dateOfBirth);
  }
  answersOf("registration", { dateOfBirth: "2008-12-29" });
  assert.ok(errorsOf("registration", { startDate: "2027-02-30" }).startDate);
});

test("email and phone formats are checked", () => {
  const errors = errorsOf("registration", { parent1Email: "parent", parent1Mobile: "12345" });
  assert.ok(errors.parent1Email && errors.parent1Mobile);
});

test("row errors are addressed by path, and blank trailing rows are ignored", () => {
  assert.ok(errorsOf("collection", { contacts: [adult] }).contacts);
  assert.ok(errorsOf("collection", { contacts: [adult, {}] }).contacts);
  assert.equal(
    errorsOf("collection", { contacts: [{ ...adult, mobile: "" }, adult] })["contacts.0.mobile"],
    "Enter a mobile number for contact 1.",
  );
  assert.ok(errorsOf("collection", { contacts: [adult, adult, adult, adult] }).contacts);
  const answers = answersOf("collection", { contacts: [adult, adult, {}, { name: " " }] });
  assert.deepEqual(answers.contacts, [adult, adult]);
});

test("ageFrom counts whole years around birthdays and 29 February", () => {
  assert.equal(ageFrom("2022-05-04", new Date("2026-05-03T12:00:00Z")), 3);
  assert.equal(ageFrom("2022-05-04", new Date("2026-05-04T12:00:00Z")), 4);
  assert.equal(ageFrom("2020-02-29", new Date("2027-02-28T12:00:00Z")), 6);
  assert.equal(ageFrom("2020-02-29", new Date("2027-03-01T12:00:00Z")), 7);
  assert.equal(ageFrom("2020-02-29", new Date("2028-02-29T12:00:00Z")), 8);
});

test("displayAnswer gives plain text", () => {
  assert.equal(displayAnswer(field("health", "gpName"), undefined), "Not answered");
  assert.equal(displayAnswer(field("faith", "faithMoment"), false), "No");
  assert.equal(displayAnswer(field("registration", "days"), ["Mon", "Tue"]), "Mon, Tue");
  assert.equal(displayAnswer(field("registration", "dateOfBirth"), "2022-05-04"), "4 May 2022");
  assert.equal(
    displayAnswer(field("collection", "collectors"), [adult]),
    "1. Name: Test Adult; Relationship: Aunt; Mobile: 07700 900000",
  );
});

test("signed wording cannot change without a new version", () => {
  const pinned: Record<FormKey, string> = {
    registration: "2027-01.2:70060481e3d37103",
    collection: "2027-01.2:db2e387b04670411",
    health: "2027-01.2:e9edd23c0813873d",
    about: "2027-01.2:ffe22d4d4611354b",
    photos: "2027-01.2:161bf9881c546cc3",
    faith: "2027-01.2:5dca187f486c3560",
  };
  for (const key of formKeys) {
    const hash = createHash("sha256").update(JSON.stringify(familyForms[key])).digest("hex").slice(0, 16);
    assert.equal(`${familyForms[key].version}:${hash}`, pinned[key], `${key} changed: raise its version, then update this pin`);
  }
});
