import { z } from "zod";
import { hasAgreed, type FormDefinition, type FormField, type SimpleField } from "./definition";

export type SimpleValue = string | boolean | string[];
export type Row = Record<string, SimpleValue>;
export type Answers = Record<string, SimpleValue | Row[]>;

const limits = { text: 200, longtext: 2000, tel: 40, email: 254, date: 10 } as const;

// Unanswered controls arrive as "" or null. They are left out, not rejected.
const blankable = (schema: z.ZodType) =>
  z.preprocess((value) => (value === "" || value === null ? undefined : value), schema.optional());

function simpleSchema(field: SimpleField): z.ZodType {
  switch (field.kind) {
    case "tick":
      return blankable(z.boolean());
    case "yesno":
      return blankable(field.other ? z.union([z.boolean(), z.literal(field.other)]) : z.boolean());
    case "choice":
      return blankable(z.enum([...field.options]));
    case "choices":
      return blankable(z.array(z.enum([...field.options])).max(100).transform((values) => [...new Set(values)]));
    default:
      // Postgres cannot store NUL in JSON.
      return blankable(z.string().overwrite((value) => value.replaceAll("\0", "")).trim().max(limits[field.kind]));
  }
}

const isEmpty = (value: unknown) =>
  value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

const compact = (record: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(record).filter(([, value]) => !isEmpty(value)));

const objectSchema = (fields: FormField[], capRows: boolean): z.ZodType<Record<string, unknown>> =>
  z.object(Object.fromEntries(fields.map((field) => {
    if (field.kind !== "rows") return [field.id, simpleSchema(field)];
    const rows = z.array(objectSchema(field.columns, capRows)).max(100);
    return [field.id, blankable(capRows ? rows.transform((list) => list.slice(0, field.max)) : rows)];
  }))).transform(compact);

const fieldsOf = (form: FormDefinition) => form.sections.flatMap((section) => section.fields);

/** Lenient parse for saving work in progress. Throws a ZodError on wrong shapes or over-length text. Keeps nothing until the parent has agreed. */
export function parseDraft(form: FormDefinition, input: unknown): Answers {
  const answers = objectSchema(fieldsOf(form), true).parse(input) as Answers; // the schema is built from the field kinds
  if (!hasAgreed(form, answers)) return {};
  // An answer that waits on the agreement goes with it.
  return Object.fromEntries(Object.entries(answers).filter(([id]) =>
    fieldsOf(form).every((field) => field.id !== id || field.showIf?.field !== "agree" || isVisible(field, answers))));
}

export function isVisible(field: FormField, answers: Record<string, unknown>): boolean {
  return !field.showIf || answers[field.showIf.field] === field.showIf.equals;
}

const ukDate = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

/** Whole years on the UK calendar. A 29 February birthday counts from 1 March in other years. */
export function ageFrom(dateOfBirth: string, today: Date): number {
  const now = ukDate(today);
  return Number(now.slice(0, 4)) - Number(dateOfBirth.slice(0, 4)) - (now.slice(5) < dateOfBirth.slice(5) ? 1 : 0);
}

function problem(field: SimpleField, value: SimpleValue | undefined, today: Date): string | null {
  if (value === undefined || (field.kind === "tick" && !value)) {
    return field.required ? (field.error ?? "Answer this question") : null;
  }
  if (typeof value !== "string") return null;
  if (field.kind === "email" && !z.email().safeParse(value).success) return "Enter an email address like name@example.com";
  if (field.kind === "tel" && value.replace(/\D/g, "").length < 7) return "Enter a phone number with at least 7 digits";
  if (field.kind === "date") {
    if (!z.iso.date().safeParse(value).success) return "Enter a real date";
    if (field.birthDate && (value >= ukDate(today) || ageFrom(value, today) >= 18)) {
      return "Check the date of birth. It should be in the past and within the last 18 years";
    }
  }
  return null;
}

export type Submission = { ok: true; answers: Answers } | { ok: false; errors: Record<string, string> };

/** Strict parse for signing. Error keys are field paths such as "contacts.0.mobile". */
export function parseSubmission(form: FormDefinition, input: unknown, today: Date = new Date()): Submission {
  const parsed = objectSchema(fieldsOf(form), false).safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: Object.fromEntries(parsed.error.issues.map((issue) => [
        issue.path.join(".") || "form",
        issue.code === "too_big" ? "This answer is too long. Please shorten it." : "Check this answer.",
      ])),
    };
  }

  const draft = parsed.data as Answers; // the schema is built from the field kinds
  const answers: Answers = {};
  const errors: Record<string, string> = {};

  const check = (field: SimpleField, source: Row | Answers, target: Row | Answers, path: string, where = "") => {
    const value = source[field.id] as SimpleValue | undefined;
    const message = problem(field, value, today);
    if (message) errors[path] = `${message}${where}.`;
    if (value !== undefined) target[field.id] = value;
    else if (field.kind === "tick") target[field.id] = false;
  };

  for (const field of fieldsOf(form)) {
    if (!isVisible(field, answers)) continue;
    if (field.kind !== "rows") {
      check(field, draft, answers, field.id);
      continue;
    }
    const rows = [...((draft[field.id] as Row[] | undefined) ?? [])];
    while (rows.length && Object.values(rows[rows.length - 1]).every((value) => value === false)) rows.pop();
    if (rows.length < field.min) errors[field.id] = `${field.error ?? "Add another row"}.`;
    else if (rows.length > field.max) errors[field.id] = `You can add up to ${field.max} here.`;
    const cleaned = rows.map((row, index) => {
      const target: Row = {};
      for (const column of field.columns) {
        check(column, row, target, `${field.id}.${index}.${column.id}`, ` for ${field.rowLabel} ${index + 1}`);
      }
      return target;
    });
    if (cleaned.length) answers[field.id] = cleaned;
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, answers };
}

/** Plain text for the admin view and print. */
export function displayAnswer(field: FormField, value: unknown): string {
  if (isEmpty(value) || value === null) return "Not answered";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (field.kind === "rows" && Array.isArray(value)) {
    return value.map((row: Row, index) => `${index + 1}. ${field.columns
      .filter((column) => !isEmpty(row[column.id]))
      .map((column) => `${column.label}: ${displayAnswer(column, row[column.id])}`)
      .join("; ")}`).join("\n");
  }
  if (Array.isArray(value)) return value.join(", ");
  if (field.kind === "date" && z.iso.date().safeParse(value).success) {
    return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(String(value)));
  }
  return String(value);
}
