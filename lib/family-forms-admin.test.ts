import { test } from "node:test";
import assert from "node:assert/strict";
import { familyForms, type FormKey } from "./portal/forms/definition";
import {
  allergyLine, changesFrom, childProfile, collectingName, collection, oneParentOnly, collectorsOf, groupStatus, namedTag, parseDefinition, safetyFacts, submissionRow,
  type AdminSubmission, type SafetyFact,
} from "./portal/forms/safety";

let seq = 0;
const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const mum = uid(1);
const dad = uid(2);

function sub(form: FormKey, signer: string, day: number, answers: Record<string, unknown>, extra: Record<string, unknown> = {}): AdminSubmission {
  seq += 1;
  return submissionRow.parse({
    submission_id: uid(100 + seq), form, version: seq, membership_id: signer, signer_active: true,
    child_name: "Test Child", definition: familyForms[form], answers,
    signed_name: signer === mum ? "Test Mum" : "Test Dad",
    submitted_at: new Date(Date.UTC(2027, 0, day, 9)).toISOString(), id_seen_indexes: [],
    privacy_url: "https://example.test/privacy", terms_url: "https://example.test/terms", ...extra,
  });
}
const fact = (subs: AdminSubmission[], key: string): SafetyFact => safetyFacts(subs).find((item) => item.key === key)!;
const text = (item: SafetyFact) => JSON.stringify(item.groups.map((group) => group.items));
const peanut = { hasAllergies: true, allergies: [{ allergy: "Peanut", reaction: "Hives", action: "Call 999" }] };
const adult = { name: "Test Aunt", relationship: "Aunt", mobile: "07700 900000" };

test("a newer form without an allergy does not hide the other parent's", () => {
  const item = fact([sub("health", mum, 1, peanut), sub("health", dad, 5, { hasAllergies: false })], "allergies");
  assert.equal(item.differs, true);
  assert.equal(item.groups.length, 2);
  assert.equal(item.groups[0].concern, true);
  assert.equal(item.groups[0].from[0].signedName, "Test Mum");
  assert.match(text(item), /Peanut.*Hives.*Call 999/);
  assert.match(text(item), /answered No/);
});

test("signers who agree are shown once with both names", () => {
  const item = fact([sub("health", mum, 1, peanut), sub("health", dad, 2, peanut)], "allergies");
  assert.equal(item.differs, false);
  assert.equal(item.groups[0].from.length, 2);
});

test("a signer whose access was removed still counts", () => {
  const item = fact([sub("registration", dad, 1, { contactRestriction: true, contactDetails: "Test Person" }, { signer_active: false }), sub("registration", mum, 3, { contactRestriction: false })], "restrictions");
  assert.equal(item.differs, true);
  assert.equal(item.groups[0].from[0].removed, true);
  assert.match(text(item), /Test Person/);
});

test("not returned is never the same as No", () => {
  const none = safetyFacts([]);
  assert.deepEqual(none.map((item) => item.missing), ["Registration form not returned", "Health form not returned", "Photo consent form not returned"]);
  assert.doesNotMatch(JSON.stringify(none), /No allergies|No contact restrictions/);
  const no = fact([sub("health", mum, 1, { hasAllergies: false })], "allergies");
  assert.equal(no.missing, null);
  assert.match(text(no), /No allergies \(answered No\)/);
});

test("blank medical answers read Left blank, not None", () => {
  const subs = [sub("health", mum, 1, { hasAllergies: false })];
  for (const key of ["conditions", "medication", "dietary"]) {
    assert.match(text(fact(subs, key)), /Left blank/);
    assert.doesNotMatch(text(fact(subs, key)), /None/);
  }
});

test("both consents are always listed, and a refusal stays a concern beside the other parent's Yes", () => {
  const given = safetyFacts([sub("health", mum, 1, { firstAidConsent: true, emergencyConsent: true })]);
  for (const key of ["firstAid", "emergencyTreatment"]) assert.match(text(given.find((item) => item.key === key)!), /"Yes"/);
  const item = fact([sub("health", mum, 1, { emergencyConsent: false }), sub("health", dad, 2, { emergencyConsent: true })], "emergencyTreatment");
  assert.equal(item.differs, true);
  assert.deepEqual(item.groups.map((group) => [group.concern, group.items[0].title]), [[true, "No"], [false, "Yes"]]);
  assert.match(text(fact([sub("health", mum, 1, {})], "firstAid")), /Not answered/);
});

test("the GP name and phone are listed", () => {
  const item = fact([sub("health", mum, 1, { gpName: "Dr Test", gpPhone: "01233 900111" })], "gp");
  assert.deepEqual(item.groups[0].items[0], { title: "Dr Test", details: [{ label: "GP phone", text: "01233 900111", tel: true }] });
});

test("two parents with the same restriction words give them once", () => {
  const yes = { contactRestriction: true, contactDetails: "Test Person must not collect" };
  const item = fact([sub("registration", mum, 1, yes), sub("registration", dad, 2, { ...yes, contactDetails: " test person  must not collect " })], "restrictions");
  assert.equal(item.groups.length, 1);
  assert.equal(item.groups[0].from.length, 2);
});

test("photo uses not allowed come from any signer", () => {
  const item = fact([sub("photos", mum, 1, { photoSocial: false, photoRecord: true }), sub("photos", dad, 2, { photoSocial: true, photoRecord: true })], "photos");
  assert.match(text(item), /Used on Goldleaf social media/);
  assert.doesNotMatch(text(item), /record learning/);
});

test("each collector is listed once, with who named them", () => {
  const uncle = { ...adult, name: "Test Uncle", mobile: "07700 900002" };
  const lists = collection([
    sub("collection", mum, 1, { collectors: [adult], password: "bluebell" }),
    sub("collection", dad, 2, { collectors: [{ ...adult, name: " test  aunt", mobile: "07700900000" }, uncle], password: "bluebell" }),
  ]);
  assert.deepEqual(lists.people.map((person) => [person.name, namedTag(person.namedBy, lists.from.length)]), [[" test  aunt", "Named by both parents"], ["Test Uncle", "Named by Test Dad only"]]);
  assert.deepEqual(lists.people.map((person) => oneParentOnly(person, lists.from.length)), [false, true]);
  assert.equal(lists.passwords.length, 1);
  assert.equal(namedTag(lists.people[0].namedBy, 1), null);
});

test("the same name with a different number stays two people", () => {
  const lists = collection([sub("collection", mum, 1, { collectors: [adult] }), sub("collection", dad, 2, { collectors: [{ ...adult, mobile: "07700 900009" }] })]);
  assert.deepEqual(lists.people.map((person) => person.mobile), ["07700 900009", "07700 900000"]);
});

test("ID ticks save to every form and show seen only when all say so", () => {
  const two = { collectors: [adult, { ...adult, name: "Test Uncle" }] };
  const first = sub("collection", mum, 1, two, { id_seen_indexes: [1] });
  assert.deepEqual(collectorsOf(first).map((person) => [person.index, person.idSeen]), [[0, false], [1, true]]);
  const second = sub("collection", dad, 2, { collectors: [...two.collectors].reverse() }, { id_seen_indexes: [0] });
  assert.deepEqual(collection([first, second]).people.map((person) => [person.name, person.seen, person.ticks.map((tick) => tick.index)]), [["Test Uncle", true, [0, 1]], ["Test Aunt", false, [1, 0]]]);
});

test("different passwords stay separate and attributed", () => {
  const lists = collection([sub("collection", mum, 1, { password: "bluebell" }), sub("collection", dad, 2, { password: "poppy" })]);
  assert.deepEqual(lists.passwords.map((row) => [row.password, row.from.map((source) => source.signedName)]), [["poppy", ["Test Dad"]], ["bluebell", ["Test Mum"]]]);
});

test("changed collectors and password are flagged, and no password reaches the facts", () => {
  const before = sub("collection", mum, 1, { collectors: [adult], password: "bluebell" });
  const after = sub("collection", mum, 2, { collectors: [{ ...adult, mobile: "07700 900001" }], password: "daisy" });
  assert.deepEqual(changesFrom(before, after), ["Who may collect", "Collection password"]);
  assert.deepEqual(collection([before, after]).from[0].changed, ["Who may collect", "Collection password"]);
  assert.doesNotMatch(JSON.stringify(safetyFacts([before, after])), /bluebell|daisy/);
});

test("both answers to a disputed restriction or allergy are kept, the restrictive one first", () => {
  for (const [form, key, yes, no] of [
    ["registration", "restrictions", { contactRestriction: true, contactDetails: "Test Person" }, { contactRestriction: false }],
    ["health", "allergies", peanut, { hasAllergies: false }],
  ] as const) {
    for (const [first, second] of [[yes, no], [no, yes]]) {
      const item = fact([sub(form, mum, 1, first), sub(form, dad, 5, second)], key);
      assert.equal(item.differs, true);
      assert.deepEqual(item.groups.map((group) => group.concern), [true, false]);
      assert.equal(item.groups.flatMap((group) => group.from).length, 2);
    }
  }
});

test("a parent dropping their own allergy is flagged as changed", () => {
  const item = fact([sub("health", mum, 1, peanut), sub("health", mum, 2, { hasAllergies: false })], "allergies");
  assert.deepEqual(item.groups[0].from[0].changed, ["Allergies"]);
});

test("emergency contacts are listed once each, keeping the other number either parent gave", () => {
  const lists = collection([sub("collection", mum, 1, { contacts: [{ ...adult, otherPhone: "01233 900000" }] }), sub("collection", dad, 2, { contacts: [adult] })]);
  assert.equal(lists.contacts.length, 1);
  assert.deepEqual(lists.contacts[0].otherPhones, ["01233 900000"]);
  assert.equal(namedTag(lists.contacts[0].namedBy, 2), "Named by both parents");
  const both = collection([
    sub("collection", mum, 1, { contacts: [{ ...adult, otherPhone: "01233 900000" }] }),
    sub("collection", dad, 2, { contacts: [{ ...adult, otherPhone: "01233 900555" }] }),
  ]);
  assert.deepEqual([...both.contacts[0].otherPhones].sort(), ["01233 900000", "01233 900555"]);
});

test("one number written two ways is one person, and removed access shows beside the name", () => {
  const abroad = { ...adult, mobile: "+44 7700 900000" };
  const lists = collection([
    sub("collection", mum, 1, { collectors: [{ ...adult, mobile: "07700900000" }] }),
    sub("collection", dad, 2, { collectors: [abroad, { ...adult, name: "Test Uncle" }] }, { signer_active: false }),
  ]);
  assert.equal(lists.people.length, 2);
  assert.equal(oneParentOnly(lists.people[0], 2), false);
  assert.match(namedTag(lists.people[1].namedBy, 2)!, /access since removed/);
});

test("a malformed stored definition is rejected, not thrown, and safety still reads answers", () => {
  assert.equal(parseDefinition({ title: 3 }), null);
  assert.equal(parseDefinition(null), null);
  for (const form of Object.values(familyForms)) assert.equal(parseDefinition(form)?.title, form.title);
  const broken = sub("health", mum, 1, peanut, { definition: { nope: true } });
  assert.equal(broken.definition, null);
  assert.match(text(fact([broken], "allergies")), /Peanut/);
  assert.match(text(fact([sub("photos", mum, 1, { photoSocial: false }, { definition: {} })], "photos")), /photoSocial/);
});

test("age and preferred name come from the latest registration", () => {
  const profile = childProfile([sub("registration", mum, 1, { dateOfBirth: "2022-01-01" }), sub("registration", dad, 2, { dateOfBirth: "2022-05-04", childPreferredName: "Testy" })]);
  assert.deepEqual(profile, { dateOfBirth: "2022-05-04", preferredName: "Testy" });
  assert.deepEqual(childProfile([]), { dateOfBirth: null, preferredName: null });
});

test("outstanding children and families come first; Faith Moment is optional", () => {
  const rows = (child: number, family: number, missing: string[]) => ["registration", "collection", "health", "about", "photos", "faith"].map((form) => ({
    child_id: uid(child), family_id: uid(family), family_name: null, child_name: `Child ${child}`, form: form as FormKey,
    submitted_at: missing.includes(form) ? null : "2027-01-02T09:00:00.000Z", has_draft: false,
  }));
  const families = groupStatus([...rows(10, 50, ["faith"]), ...rows(11, 51, []), ...rows(12, 51, ["health"])]);
  assert.deepEqual(families.map((family) => family.children.map((child) => [child.childName, child.complete])), [[["Child 12", false], ["Child 11", true]], [["Child 10", true]]]);
  assert.deepEqual(families[0].children[0].missing, ["health"]);
  assert.deepEqual(groupStatus(rows(13, 52, ["photos", "health", "faith"]))[0].children[0].missing, ["health", "photos"]);
});

test("each submission keeps the links in force when it was signed", () => {
  const signed = sub("health", mum, 1, {});
  assert.deepEqual([signed.privacyUrl, signed.termsUrl], ["https://example.test/privacy", "https://example.test/terms"]);
  assert.equal(sub("about", mum, 2, {}, { privacy_url: null, terms_url: null }).privacyUrl, null);
});

test("a change is reported only under the fact that changed", () => {
  const health1 = sub("health", mum, 1, { ...peanut, conditions: "Asthma" });
  const health2 = sub("health", mum, 2, { hasAllergies: false, conditions: "Eczema" });
  const before = sub("collection", mum, 3, { collectors: [adult], contacts: [adult], password: "bluebell" });
  const after = sub("collection", mum, 4, { collectors: [adult], contacts: [], password: "daisy" });
  const facts = safetyFacts([health1, health2, before, after]);
  const changed = Object.fromEntries(facts.map((item) => [item.key, item.groups.flatMap((group) => group.from.flatMap((source) => source.changed))]));
  assert.deepEqual(changed.allergies, ["Allergies"]);
  assert.deepEqual(collection([before, after]).from[0].changed, ["Collection password"]);
  for (const key of ["conditions", "medication", "dietary", "photos"]) assert.deepEqual(changed[key] ?? [], []);
});

test("facts run in the order they are needed at the door", () => {
  const keys = safetyFacts([sub("health", mum, 1, { emergencyConsent: false }), sub("registration", mum, 1, {}), sub("collection", mum, 1, {}), sub("photos", mum, 1, {})]).map((item) => item.key);
  assert.deepEqual(keys, ["restrictions", "allergies", "conditions", "medication", "firstAid", "emergencyTreatment", "gp", "dietary", "photos"]);
});

test("the stored confirmation tick is kept with the wording", () => {
  assert.equal(parseDefinition(familyForms.registration)?.confirmation, familyForms.registration.confirmation);
  assert.equal(parseDefinition(familyForms.health)?.confirmation, undefined);
});

test("people both parents named come before people only one named", () => {
  const person = (name: string) => ({ ...adult, name });
  const lists = collection([
    sub("collection", mum, 1, { collectors: [person("Test Both")] }),
    sub("collection", dad, 2, { collectors: [person("Test Dads"), person("Test Both")] }),
  ]);
  assert.deepEqual(lists.people.map((entry) => [entry.name, oneParentOnly(entry, 2)]), [["Test Both", false], ["Test Dads", true]]);
  const single = collection([sub("collection", mum, 1, { collectors: [adult] })]);
  assert.equal(oneParentOnly(single.people[0], single.from.length), false);
});

test("the allergy line under the name says what is known", () => {
  const line = (...subs: AdminSubmission[]) => allergyLine(safetyFacts(subs));
  const no = { hasAllergies: false };
  const two = { hasAllergies: true, allergies: [{ allergy: "Peanuts" }, { allergy: "tree nuts" }] };
  assert.equal(line(), "Health form not returned");
  assert.equal(line(sub("health", mum, 1, no), sub("health", dad, 2, no)), null);
  assert.equal(line(sub("health", mum, 1, two), sub("health", dad, 2, no)), "Allergies: Peanuts and tree nuts");
  assert.equal(line(sub("health", mum, 1, two), sub("health", dad, 2, { hasAllergies: true, allergies: [{ allergy: " peanuts" }] })), "Allergies: Peanuts and tree nuts");
  assert.equal(line(sub("health", mum, 1, {})), "Allergy question not answered");
  assert.equal(line(sub("health", mum, 1, { hasAllergies: true })), "Has allergies, no details given");
});

test("the collecting heading uses the preferred name, else the first name", () => {
  assert.equal(collectingName("Amara Jane Example", "Ama"), "Ama");
  assert.equal(collectingName(" Amara Jane Example", null), "Amara");
});
