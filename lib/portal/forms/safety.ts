import { z } from "zod";
import { formKeys, type FormKey } from "./definition";

const simpleField = z.object({
  id: z.string(),
  label: z.string(),
  hint: z.string().optional(),
  kind: z.enum(["text", "longtext", "tel", "email", "tick", "date", "choice", "choices", "yesno"]),
  showIf: z.object({ field: z.string(), equals: z.union([z.string(), z.boolean()]) }).optional(),
});
const rowsField = simpleField.extend({ kind: z.literal("rows"), rowLabel: z.string(), columns: z.array(simpleField) });
const definitionSchema = z.object({
  title: z.string(),
  intro: z.string().optional(),
  notesTitle: z.string().optional(),
  notes: z.array(z.string()).optional(),
  declaration: z.string().optional(),
  confirmation: z.string().optional(),
  sections: z.array(z.object({
    id: z.string(),
    title: z.string(),
    intro: z.string().optional(),
    fields: z.array(z.union([rowsField, simpleField])),
  })),
});
export type StoredDefinition = z.infer<typeof definitionSchema>;
export type StoredField = StoredDefinition["sections"][number]["fields"][number];

export function parseDefinition(input: unknown): StoredDefinition | null {
  const parsed = definitionSchema.safeParse(input);
  return parsed.success ? parsed.data : null;
}

const timestamp = z.union([z.date(), z.iso.datetime({ offset: true })])
  .transform((value) => (value instanceof Date ? value : new Date(value)).toISOString());

export const submissionRow = z.object({
  submission_id: z.uuid(),
  form: z.enum(formKeys),
  version: z.number().int().positive(),
  membership_id: z.uuid(),
  signer_active: z.boolean(),
  child_name: z.string(),
  definition: z.unknown(),
  answers: z.record(z.string(), z.unknown()),
  signed_name: z.string().nullable(),
  submitted_at: timestamp,
  id_seen_indexes: z.array(z.number().int().nonnegative()),
  privacy_url: z.string().nullable(),
  terms_url: z.string().nullable(),
}).transform((row) => ({
  id: row.submission_id,
  form: row.form,
  version: row.version,
  membershipId: row.membership_id,
  signerActive: row.signer_active,
  childName: row.child_name,
  definition: parseDefinition(row.definition),
  answers: row.answers,
  signedName: row.signed_name,
  submittedAt: row.submitted_at,
  idSeen: row.id_seen_indexes,
  privacyUrl: row.privacy_url,
  termsUrl: row.terms_url,
}));
export type AdminSubmission = z.infer<typeof submissionRow>;

const newestFirst = (a: AdminSubmission, b: AdminSubmission) =>
  b.submittedAt.localeCompare(a.submittedAt) || b.version - a.version;

export const submissionsOf = (all: AdminSubmission[], form: FormKey) =>
  all.filter((item) => item.form === form).sort(newestFirst);

/** The newest submission from each signer, including signers whose access has since gone. */
export function latestBySigner(all: AdminSubmission[], form: FormKey): AdminSubmission[] {
  const seen = new Set<string>();
  return submissionsOf(all, form).filter((item) => !seen.has(item.membershipId) && seen.add(item.membershipId));
}

export const previousBySigner = (all: AdminSubmission[], current: AdminSubmission) =>
  submissionsOf(all, current.form).find((item) => item.membershipId === current.membershipId && item.version < current.version);

const watched: [string, string[]][] = [
  ["Contact restrictions", ["contactRestriction", "contactDetails"]],
  ["Allergies", ["hasAllergies", "allergies"]],
  ["Who may collect", ["collectors"]],
  ["Collection password", ["password"]],
];

export function changesFrom(previous: AdminSubmission, current: AdminSubmission): string[] {
  const pick = (item: AdminSubmission, ids: string[]) => JSON.stringify(ids.map((id) => item.answers[id] ?? null));
  return watched.filter(([, ids]) => pick(previous, ids) !== pick(current, ids)).map(([label]) => label);
}

const textOf = (value: unknown) => (typeof value === "string" ? value : "");
const rowsOf = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((row): row is Record<string, unknown> => typeof row === "object" && row !== null) : [];
const same = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export interface SafetyDetail { label: string; text: string; tel?: boolean }
export interface SafetyItem { title: string; details: SafetyDetail[] }
export interface SafetySource { signedName: string; at: string; version: number; removed: boolean; changed: string[] }
export interface SafetyGroup { concern: boolean; items: SafetyItem[]; from: SafetySource[] }
export interface SafetyFact {
  key: string;
  title: string;
  missing: string | null;
  differs: boolean;
  note?: string;
  groups: SafetyGroup[];
}

interface Reading { concern: boolean; items: SafetyItem[] }
const item = (title: string, details: SafetyDetail[] = []): SafetyItem => ({ title, details });

// Which changes each fact reports. A fact not listed here reports none.
const reportedChanges: Record<string, string[]> = {
  allergies: ["Allergies"],
  restrictions: ["Contact restrictions"],
  collection: ["Who may collect", "Collection password"],
};

function sourceOf(all: AdminSubmission[], submission: AdminSubmission, key: string): SafetySource {
  const previous = previousBySigner(all, submission);
  return {
    signedName: submission.signedName ?? "Parent or carer",
    at: submission.submittedAt,
    version: submission.version,
    removed: !submission.signerActive,
    changed: previous ? changesFrom(previous, submission).filter((label) => reportedChanges[key]?.includes(label)) : [],
  };
}

/** Signers who said the same thing share a group. Anything worrying sorts first. */
function fact(all: AdminSubmission[], form: FormKey, key: string, title: string, read: (submission: AdminSubmission) => Reading): SafetyFact {
  const groups = new Map<string, SafetyGroup>();
  for (const submission of latestBySigner(all, form)) {
    const reading = read(submission);
    const id = reading.items.map((entry) => [entry.title, ...entry.details.map((d) => d.text)].map(same).join("|")).sort().join("\n");
    const source = sourceOf(all, submission, key);
    const group = groups.get(id);
    if (group) group.from.push(source);
    else groups.set(id, { ...reading, from: [source] });
  }
  const list = [...groups.values()].sort((a, b) => Number(b.concern) - Number(a.concern));
  return { key, title, missing: null, differs: list.length > 1, groups: list };
}

const missing = (key: string, title: string, message: string): SafetyFact =>
  ({ key, title, missing: message, differs: false, groups: [] });

const freeText = (field: string) => (submission: AdminSubmission): Reading => {
  const value = textOf(submission.answers[field]);
  return { concern: Boolean(value), items: [item(value || "Left blank")] };
};

export function collectorsOf(submission: AdminSubmission) {
  return rowsOf(submission.answers.collectors).map((row, index) => ({
    index,
    name: textOf(row.name),
    relationship: textOf(row.relationship),
    mobile: textOf(row.mobile),
    idSeen: submission.idSeen.includes(index),
  }));
}

const phone = (label: string, value: unknown): SafetyDetail[] =>
  textOf(value) ? [{ label, text: textOf(value), tel: true }] : [];

export function safetyFacts(all: AdminSubmission[]): SafetyFact[] {
  const has = (form: FormKey) => all.some((submission) => submission.form === form);
  const facts: SafetyFact[] = [];

  if (!has("registration")) facts.push(missing("restrictions", "Contact restrictions", "Registration form not returned"));
  else facts.push(fact(all, "registration", "restrictions", "Contact restrictions", ({ answers }) => {
    if (answers.contactRestriction === false) return { concern: false, items: [item("No contact restrictions (answered No)")] };
    if (answers.contactRestriction !== true) return { concern: true, items: [item("Contact question not answered")] };
    return { concern: true, items: [item("Someone must not collect or have contact", [{ label: "Details", text: textOf(answers.contactDetails) || "Left blank" }])] };
  }));

  if (!has("health")) facts.push(missing("health", "Allergies and medical needs", "Health form not returned"));
  else facts.push(fact(all, "health", "allergies", "Allergies", ({ answers }) => {
    if (answers.hasAllergies === false) return { concern: false, items: [item("No allergies (answered No)")] };
    const rows = rowsOf(answers.allergies).map((row) => item(textOf(row.allergy), [
      { label: "Reaction", text: textOf(row.reaction) },
      { label: "What to do", text: textOf(row.action) },
    ]));
    return answers.hasAllergies === true
      ? { concern: true, items: rows.length ? rows : [item("Has allergies, no details given")] }
      : { concern: true, items: [item("Allergy question not answered")] };
  }));

  if (has("health")) {
    facts.push(
      fact(all, "health", "conditions", "Medical conditions", freeText("conditions")),
      fact(all, "health", "medication", "Regular medication", freeText("medication")),
    );
    for (const [id, key, title] of [["firstAidConsent", "firstAid", "First aid consent"], ["emergencyConsent", "emergencyTreatment", "Emergency treatment consent"]]) {
      facts.push(fact(all, "health", key, title, ({ answers }) => ({
        concern: answers[id] !== true,
        items: [item(answers[id] === true ? "Yes" : answers[id] === false ? "No" : "Not answered")],
      })));
    }
    facts.push(fact(all, "health", "gp", "GP", ({ answers }) => ({
      concern: false,
      items: [item(textOf(answers.gpName) || "Left blank", phone("GP phone", answers.gpPhone))],
    })));
  }

  if (has("health")) facts.push(fact(all, "health", "dietary", "Dietary requirements", freeText("dietary")));

  if (!has("photos")) facts.push(missing("photos", "Photo uses not allowed", "Photo consent form not returned"));
  else facts.push(fact(all, "photos", "photos", "Photo uses not allowed", ({ answers, definition }) => {
    const labels = new Map(definition?.sections.flatMap((section) => section.fields).map((field) => [field.id, field.label]));
    const refused = Object.entries(answers).filter(([, value]) => value === false).map(([id]) => item(labels.get(id) ?? id));
    return refused.length ? { concern: true, items: refused } : { concern: false, items: [item("All uses allowed")] };
  }));

  return facts;
}

export interface Tick { submissionId: string; index: number }
export interface Person { name: string; relationship: string; mobile: string; otherPhones: string[]; namedBy: SafetySource[] }
export interface Collector extends Person { seen: boolean; ticks: Tick[] }
export interface Collection {
  people: Collector[];
  contacts: Person[];
  passwords: { password: string; from: SafetySource[] }[];
  from: SafetySource[];
}

const phoneKey = (phone: string) => phone.replace(/[^\d+]/g, "").replace(/^(\+|00)44/, "0");
const personKey = (name: string, mobile: string) => `${name.replace(/\s+/g, "").toLowerCase()}|${phoneKey(mobile)}`;

export const signer = (source: SafetySource) => `${source.signedName}${source.removed ? " (access since removed)" : ""}`;

/** Adds the signer to a person already listed under this name and number, or lists them. */
function named<T extends Person>(people: Map<string, T>, source: SafetySource, person: T): T {
  const key = personKey(person.name, person.mobile);
  const known = people.get(key) ?? person;
  people.set(key, known);
  if (!known.namedBy.includes(source)) known.namedBy.push(source);
  return known;
}

/**
 * Every signer's latest collection form as one. Each person appears once, and their ID counts as seen
 * only when every form that lists them says so.
 */
export function collection(all: AdminSubmission[]): Collection {
  const people = new Map<string, Collector>();
  const contacts = new Map<string, Person>();
  const passwords = new Map<string, SafetySource[]>();
  const from: SafetySource[] = [];
  for (const submission of latestBySigner(all, "collection")) {
    const source = sourceOf(all, submission, "collection");
    from.push(source);
    for (const { index, idSeen, ...person } of collectorsOf(submission)) {
      const known = named(people, source, { ...person, otherPhones: [], namedBy: [], seen: true, ticks: [] });
      known.seen &&= idSeen;
      known.ticks.push({ submissionId: submission.id, index });
    }
    for (const row of rowsOf(submission.answers.contacts)) {
      const known = named(contacts, source, {
        name: textOf(row.name), relationship: textOf(row.relationship), mobile: textOf(row.mobile), otherPhones: [], namedBy: [],
      });
      const other = textOf(row.otherPhone);
      if (other && !known.otherPhones.some((phone) => phoneKey(phone) === phoneKey(other))) known.otherPhones.push(other);
    }
    const password = textOf(submission.answers.password).trim();
    passwords.set(password, [...(passwords.get(password) ?? []), source]);
  }
  // Those every parent named come first; the order is otherwise the newest form's.
  const ordered = [...people.values()].sort((a, b) => Number(oneParentOnly(a, from.length)) - Number(oneParentOnly(b, from.length)));
  return { people: ordered, contacts: [...contacts.values()], passwords: [...passwords].map(([password, sources]) => ({ password, from: sources })), from };
}

export const oneParentOnly = (person: Person, signers: number) => person.namedBy.length < signers;

/** The line under the child's name. Null only when everyone asked answered No. */
export function allergyLine(facts: SafetyFact[]): string | null {
  const health = facts.find((entry) => entry.key === "health");
  if (health) return health.missing;
  const items = facts.find((entry) => entry.key === "allergies")?.groups.filter((group) => group.concern).flatMap((group) => group.items) ?? [];
  const names = new Map(items.filter((entry) => entry.details.length && entry.title).map((entry) => [same(entry.title), entry.title.trim()]));
  if (names.size) return `Allergies: ${new Intl.ListFormat("en-GB").format(names.values())}`;
  return items[0]?.title || null;
}

export const collectingName = (childName: string, preferredName: string | null) =>
  preferredName?.trim() || childName.trim().split(/\s+/)[0];

/** Who named a person. Says nothing until there are two parents to tell apart. */
export function namedTag(namedBy: SafetySource[], signers: number): string | null {
  if (signers < 2) return null;
  if (namedBy.length === signers) return signers === 2 ? "Named by both parents" : "Named by all parents";
  return `Named by ${namedBy.map(signer).join(" and ")} only`;
}

export function childProfile(all: AdminSubmission[]) {
  const answers = submissionsOf(all, "registration")[0]?.answers ?? {};
  const dateOfBirth = textOf(answers.dateOfBirth);
  return {
    dateOfBirth: z.iso.date().safeParse(dateOfBirth).success ? dateOfBirth : null,
    preferredName: textOf(answers.childPreferredName) || null,
  };
}

export interface StatusRow {
  child_id: string;
  family_id: string;
  family_name: string | null;
  child_name: string;
  form: FormKey;
  submitted_at: string | null;
  has_draft: boolean;
}
export interface ChildStatus {
  childId: string;
  childName: string;
  /** Required forms not yet returned, in form order. */
  missing: FormKey[];
  complete: boolean;
  forms: { form: FormKey; submittedAt: string | null; hasDraft: boolean }[];
}
export interface FamilyStatus { familyId: string; familyName: string; children: ChildStatus[] }

export function groupStatus(rows: StatusRow[]): FamilyStatus[] {
  const families = new Map<string, FamilyStatus>();
  const children = new Map<string, ChildStatus>();
  for (const row of rows) {
    let family = families.get(row.family_id);
    if (!family) {
      family = { familyId: row.family_id, familyName: row.family_name ?? "Unnamed family", children: [] };
      families.set(row.family_id, family);
    }
    let child = children.get(row.child_id);
    if (!child) {
      child = { childId: row.child_id, childName: row.child_name, missing: [], complete: true, forms: [] };
      children.set(row.child_id, child);
      family.children.push(child);
    }
    child.forms.push({ form: row.form, submittedAt: row.submitted_at, hasDraft: row.has_draft });
  }
  for (const child of children.values()) {
    child.missing = formKeys.filter((key) => key !== "faith" && child.forms.some((entry) => entry.form === key && !entry.submittedAt));
    child.complete = child.missing.length === 0;
  }
  const list = [...families.values()];
  for (const family of list) family.children.sort((a, b) => Number(a.complete) - Number(b.complete));
  return list.sort((a, b) => Number(a.children.every((c) => c.complete)) - Number(b.children.every((c) => c.complete)));
}
