import { test } from "node:test";
import assert from "node:assert/strict";
import { enquiryMail, fieldErrors, parseEnquiry } from "./enquiry-schema";

const shared = {
  name: "Sam Parent",
  email: "sam@example.com",
  phone: "",
  area: "TN23",
  message: "",
  consent: "on",
  company: "",
};
const early = { ...shared, childAge: "3", days: "3", where: "home" };
const primary = { ...shared, childAge: "7", sessions: "2", subjects: "  maths and reading ", schooling: "home" };

const errorsFor = (raw: Record<string, string>) => {
  const parsed = parseEnquiry(raw);
  return parsed.success ? {} : fieldErrors(parsed.error);
};
const keys = (raw: Record<string, string>) => Object.keys(errorsFor(raw)).sort();

test("every age from 2 to 11 passes with its own group's answers", () => {
  for (const childAge of ["2", "3", "4"]) assert.equal(parseEnquiry({ ...early, childAge }).success, true);
  for (const childAge of ["5", "6", "7", "8", "9", "10", "11"]) assert.equal(parseEnquiry({ ...primary, childAge }).success, true);
});
test("ages 1 and 12 fail", () => {
  for (const childAge of ["1", "12"]) assert.deepEqual(keys({ ...early, childAge }), ["childAge"]);
});
test("answers for the other age group are ignored", () => {
  const a = parseEnquiry({ ...early, sessions: "9", subjects: "x", schooling: "" });
  const b = parseEnquiry({ ...primary, days: "9", where: "moon" });
  assert.equal(a.success && !("subjects" in a.data), true);
  assert.equal(b.success && !("days" in b.data), true);
});
test("primary needs sessions, subjects and schooling", () => {
  assert.deepEqual(keys({ ...shared, childAge: "5" }), ["schooling", "sessions", "subjects"]);
  assert.deepEqual(keys({ ...primary, sessions: "5" }), ["sessions"]);
  assert.deepEqual(keys({ ...primary, subjects: " a " }), ["subjects"]);
  assert.deepEqual(keys({ ...primary, subjects: "a".repeat(201) }), ["subjects"]);
});
test("all errors show together", () => {
  assert.deepEqual(keys({ childAge: "2" }), ["area", "consent", "days", "email", "name", "where"]);
});
test("blank age reports the age and shared errors only", () => {
  assert.deepEqual(keys({}), ["area", "childAge", "consent", "email", "name"]);
  assert.deepEqual(keys({ ...shared, childAge: "" }), ["childAge"]);
});
test("filled honeypot fails validation", () => {
  assert.deepEqual(keys({ ...early, company: "spam" }), ["company"]);
});
test("mail reflects the age group", () => {
  const e = parseEnquiry(early);
  const p = parseEnquiry({ ...primary, sessions: "1" });
  assert.ok(e.success && p.success);
  assert.equal(enquiryMail(e.data).subject, "Goldleaf enquiry: age 3, 3 days a week");
  assert.match(enquiryMail(e.data).text, /Where: At our home/);
  assert.equal(enquiryMail(p.data).subject, "Goldleaf enquiry: age 7, 1 session a week");
  assert.match(enquiryMail(p.data).text, /Subjects needed: maths and reading\nSchooling: Home-educated/);
  assert.doesNotMatch(enquiryMail(p.data).text, /Where:/);
});
