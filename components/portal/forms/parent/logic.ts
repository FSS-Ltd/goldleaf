import { isVisible, type Answers, type Row, type SimpleValue } from "../../../../lib/portal/forms/answers";
import { familyForms, formKeys, type FormDefinition, type FormKey, type RowsField } from "../../../../lib/portal/forms/definition";

export type FailureReason = "stale" | "closed" | "version" | "access" | "invalid" | "failed";
export type SaveResult = { ok: true; revision: string } | { ok: false; reason: FailureReason; message: string };
export type SignInput = {
  answers: Answers;
  expectedRevision: string;
  requestId: string;
  signedName: string;
  confirmed: boolean;
  parentalConfirmed: boolean;
  /** The links shown beside the signature, which the database records with it. */
  privacyUrl: string | null;
  termsUrl: string | null;
};
export type SignResult = { ok: true } | { ok: false; reason: FailureReason; message: string; errors?: Record<string, string> };

export const failureMessages: Record<FailureReason, string> = {
  stale: "This draft was changed in another tab, so we have not saved over it. Your typing stays here until you reload.",
  closed: "Forms are closed, so this could not be saved. Your typing is still here.",
  version: "This form has changed, reload to see the new wording.",
  access: "We could not check your access. Sign in again in another tab, then try again. Your typing is still here.",
  invalid: "We could not accept one of these answers. Check them and try again.",
  failed: "We could not reach Goldleaf. Your typing is still here.",
};

/** A signature needs at least one letter, so spaces, punctuation and invisible characters do not count. */
export const isSignedName = (name: string) => name.trim().length <= 120 && /\p{L}/u.test(name);

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/London" }).format(new Date(value));

type Dates = {
  draft_updated_at: string | null;
  own_submitted_at: string | null;
  family_submitted_at: string | null;
};

export function formStatus(form: FormKey, row: Dates): string {
  const sent = familyForms[form].signature ? "Signed on" : "Sent on";
  const own = row.own_submitted_at;
  if (own) return `${sent} ${formatDate(own)}${row.draft_updated_at ? ". Change not sent yet" : ""}`;
  if (row.draft_updated_at) return "Draft saved";
  // The family date includes the caller's own, so it means another parent only when they have none.
  if (row.family_submitted_at) return `Returned by another parent on ${formatDate(row.family_submitted_at)}`;
  return "Not started";
}

export const requiredFormCount = formKeys.filter((key) => !familyForms[key].optional).length;

export const returnedCount = (rows: (Dates & { form: FormKey })[]) =>
  rows.filter((row) => !familyForms[row.form].optional && row.family_submitted_at !== null).length;

/** Consent that was given can be changed even when the forms are closed. */
export const canChange = (form: FormKey, open: boolean, ownSubmitted: boolean) =>
  open || (ownSubmitted && (form === "photos" || form === "faith"));

export const isBlankRow = (row: Row) =>
  Object.values(row).every((value) => value === "" || value === false || (Array.isArray(value) && !value.length));

export const displayRows = (field: RowsField, value: SimpleValue | Row[] | undefined): Row[] => {
  const rows = (Array.isArray(value) ? value : []) as Row[]; // a rows field only ever holds rows
  return rows.length >= field.min ? rows : [...rows, ...Array.from({ length: field.min - rows.length }, () => ({}))];
};

export function initialValues(form: FormDefinition, stored: Answers | null, childName: string): Answers {
  const values: Answers = { ...stored };
  if (form.key === "registration" && !values.childFullName) values.childFullName = childName;
  return values;
}

export const visibleFields = (form: FormDefinition, sectionIndex: number, values: Answers) =>
  form.sections[sectionIndex].fields.filter((field) => isVisible(field, values));

/** "Choose Yes or No." says nothing in a list of problems, so choice errors carry their question. */
export function errorSummary(form: FormDefinition, key: string, message: string): string {
  const field = form.sections.flatMap((section) => section.fields).find((item) => item.id === key);
  return field?.kind === "yesno" || field?.kind === "choice" ? `${field.label.replace(/[.?:]$/, "")}: ${message}` : message;
}

/** Where an error from signing belongs. The step after the last section is "Check and sign". */
export function errorTarget(form: FormDefinition, key: string): { step: number; path: string } {
  const id = key.split(".")[0];
  const step = form.sections.findIndex((section) => section.fields.some((field) => field.id === id));
  return { step: step === -1 ? form.sections.length : step, path: key };
}
