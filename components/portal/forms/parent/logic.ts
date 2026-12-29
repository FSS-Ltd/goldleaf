import { isVisible, type Answers, type Row, type SimpleValue } from "../../../../lib/portal/forms/answers";
import { familyForms, formKeys, type FormDefinition, type FormKey, type RowsField } from "../../../../lib/portal/forms/definition";

export type FailureReason = "stale" | "signed" | "closed" | "version" | "access" | "invalid" | "failed";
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
  signed: "This form has already been signed and sent. Reload to see it, then choose Make a change if you need to.",
  closed: "Forms are closed, so this could not be saved. Your typing is still here.",
  version: "This form has changed, reload to see the new wording.",
  access: "We could not check your access. Sign in again in another tab, then try again. Your typing is still here.",
  invalid: "We could not accept one of these answers. Check them and try again.",
  failed: "We could not reach Goldleaf. Your typing is still here.",
};

/** Reasons after which nothing more may be written from this page. */
export const needsReload = (reason: FailureReason) => reason === "stale" || reason === "signed" || reason === "version";

/** True only when the database has not been given the forms yet. Anything else is a real failure. */
export function formsMissing(error: unknown): boolean {
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  return code === "42883" || (code === "42501" && typeof message === "string" && message.startsWith("permission denied for function"));
}

export type AddChildReason = "closed" | "invalid" | "limit" | "access" | "missing" | "failed";
export type AddChildState = { ok: true; childId: string } | { ok: false; reason: AddChildReason; message: string } | null;

export const addChildMessages: Record<AddChildReason, string> = {
  closed: "Forms are closed at the moment, so your child could not be added.",
  invalid: "Enter your child’s full name, up to 120 characters.",
  limit: "Your family has reached the number of children you can add here. Send Goldleaf a message to add another.",
  access: "We could not check your access. Reload the page and try again.",
  missing: "Adding a child is not available yet. Send Goldleaf a message and we will add your child.",
  failed: "We could not reach Goldleaf. Try again in a moment.",
};

const addChildCodes: Record<string, AddChildReason> = { "55000": "closed", "22023": "invalid", "54000": "limit", "42501": "access" };

/** What a database refusal means. A missing function or grant is checked first, as it shares a code with refused access. */
export function addChildReason(error: unknown): AddChildReason {
  if (formsMissing(error)) return "missing";
  return addChildCodes[String((error as { code?: unknown } | null)?.code)] ?? "failed";
}

export type SaveState = { status: "idle" | "saving" | "saved" } | { status: "error"; reason: FailureReason; message: string };

/**
 * Saves run one at a time, so each sends the revision the one before returned.
 * A save with no clear answer may have landed, so the same answers are sent again before newer ones;
 * the server then recognises them and returns the revision it stored.
 */
export function createSaveQueue(start: Answers, startRevision: string) {
  let revision = startRevision;
  let saved = JSON.stringify(start);
  let unconfirmed: string | null = null;
  let finished = false;
  let tail: Promise<FailureReason | null> = Promise.resolve(null);

  async function run(
    latest: () => Answers,
    save: (answers: Answers, expectedRevision: string) => Promise<SaveResult>,
    report: (state: SaveState, saved: string) => void,
  ): Promise<FailureReason | null> {
    while (!finished) {
      const resend = unconfirmed !== null;
      const json = unconfirmed ?? JSON.stringify(latest());
      if (!resend && json === saved) break;
      report({ status: "saving" }, saved);
      let result: SaveResult;
      try {
        result = await save(JSON.parse(json) as Answers, revision);
      } catch {
        result = { ok: false, reason: "failed", message: failureMessages.failed };
      }
      if (!result.ok) {
        finished = needsReload(result.reason);
        unconfirmed = finished || result.reason === "invalid" ? null : json;
        report({ status: "error", reason: result.reason, message: result.message }, saved);
        return result.reason;
      }
      revision = result.revision;
      saved = json;
      unconfirmed = null;
      report({ status: "saved" }, saved);
      if (!resend) break;
    }
    return null;
  }

  return {
    revision: () => revision,
    pending: () => unconfirmed !== null,
    /** Whether the server is known to hold exactly these answers. */
    holds: (answers: Answers) => unconfirmed === null && JSON.stringify(answers) === saved,
    settled: () => tail,
    finish: () => { finished = true; },
    flush: (...args: Parameters<typeof run>) => (tail = tail.then(() => run(...args))),
  };
}

/** A signature needs at least one letter, so spaces, punctuation and invisible characters do not count. */
export const isSignedName = (name: string) => name.trim().length <= 120 && /\p{L}/u.test(name);

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/London" }).format(new Date(value));

type Dates = {
  draft_updated_at: string | null;
  own_submitted_at: string | null;
  family_submitted_at: string | null;
};

const shortDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" }).format(new Date(value));

export function formStatus(form: FormKey, row: Dates): string {
  const sent = familyForms[form].signature ? "Signed" : "Sent";
  const own = row.own_submitted_at;
  if (own) return `${sent} ${shortDate(own)}${row.draft_updated_at ? ". Change not sent yet" : ""}`;
  if (row.draft_updated_at) return "Draft saved";
  // The family date includes the caller's own, so it means another parent only when they have none.
  if (row.family_submitted_at) return `Returned by another parent on ${shortDate(row.family_submitted_at)}`;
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

/** What the button bar says about the draft. */
export function saveNote({ saving, unsaved, savedAt, open, agreed }: { saving: boolean; unsaved: boolean; savedAt: Date | null; open: boolean; agreed: boolean }): string {
  // The server keeps nothing without the agreement, and clears what it had.
  if (!agreed) return "Nothing is kept until you agree";
  if (saving) return "Saving…";
  if (unsaved) return "Not saved yet";
  if (savedAt) return `Saved at ${new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone: "Europe/London" }).format(savedAt)}`;
  return open ? "Saves as you go" : "";
}

type ChildForm = Dates & { child_id: string; form: FormKey };

/** The one thing to do next on the list: a saved draft first, then the first required form nobody has returned. */
export function nextAction<Row extends ChildForm>(rows: Row[]): Row | null {
  const ordered = [...new Set(rows.map((row) => row.child_id))].flatMap((id) =>
    formKeys.flatMap((form) => rows.filter((row) => row.child_id === id && row.form === form)));
  return ordered.find((row) => row.draft_updated_at)
    ?? ordered.find((row) => !familyForms[row.form].optional && !row.family_submitted_at)
    ?? null;
}

export type AfterSending = { next: FormKey | null; left: number; faith: boolean };

/** What to offer after sending a form. null when the list is unknown, so nothing is claimed about it. */
export function afterSending(rows: ChildForm[], childId: string, sent: FormKey): AfterSending | null {
  const open = rows.filter((row) => row.child_id === childId && row.form !== sent && !row.family_submitted_at).map((row) => row.form);
  if (!rows.some((row) => row.child_id === childId)) return null;
  const required = formKeys.filter((key) => open.includes(key) && !familyForms[key].optional);
  return { next: required[0] ?? null, left: required.length, faith: open.includes("faith") };
}

/** Required forms no parent has returned yet, across every child in the list. */
export const requiredLeft = (rows: (Dates & { child_id: string; form: FormKey })[]) =>
  new Set(rows.map((row) => row.child_id)).size * requiredFormCount - returnedCount(rows);

/** The due date, until that day ends in the UK and while something is still to return. `due` is YYYY-MM-DD. */
export function formsDueLine(due: string, now: Date, left: number, children: number): string | null {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now);
  if (left <= 0 || today > due) return null;
  const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const part = Object.fromEntries(day.formatToParts(new Date(`${due}T12:00:00Z`)).map(({ type, value }) => [type, value]));
  return `Please return the five forms${children > 1 ? " for each child" : ""} by ${part.weekday} ${part.day} ${part.month}.`;
}

/** The home card's count. With more than one child it is said per child, so it is clear whose forms are left. */
export function toReturn(rows: (Dates & { child_id: string; child_name: string; form: FormKey })[]): string {
  if (requiredLeft(rows) === 0) return "All forms returned.";
  const children = [...new Set(rows.map((row) => row.child_id))].map((id) => {
    const own = rows.filter((row) => row.child_id === id);
    return { name: own[0].child_name, left: requiredFormCount - returnedCount(own) };
  });
  if (children.length === 1) return `${children[0].left} ${children[0].left === 1 ? "form" : "forms"} still to return.`;
  return children.map(({ name, left }) => `${name}: ${left ? `${left} to return` : "all returned"}.`).join(" ");
}
