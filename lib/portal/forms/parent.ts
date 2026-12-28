import "server-only";
import { z } from "zod";
import { requirePortalIdentity } from "../access";
import { portalDatabase } from "../database";
import { timestamp, uuid } from "../learning-schemas";
import type { Answers } from "./answers";
import { formKeys, type FormDefinition, type FormKey } from "./definition";

const revision = z.string().regex(/^(0|[1-9]\d{0,18})$/);
const answers = z.record(z.string(), z.unknown()).transform((value) => value as Answers); // written only through parseDraft and parseSubmission

const listRow = z.object({
  child_id: uuid,
  family_id: uuid,
  child_name: z.string(),
  form: z.enum(formKeys),
  draft_updated_at: timestamp.nullable(),
  own_submitted_at: timestamp.nullable(),
  family_submitted_at: timestamp.nullable(),
});
const formRow = z.object({
  child_name: z.string(),
  draft_answers: answers.nullable(),
  draft_revision: revision,
  submitted_answers: answers.nullable(),
  submitted_version: z.number().int().positive().nullable(),
  submitted_at: timestamp.nullable(),
  family_submitted_at: timestamp.nullable(),
});

export type ParentFormRow = z.infer<typeof listRow>;
export type ParentForm = z.infer<typeof formRow>;

export type FormErrorReason = "stale" | "closed" | "access" | "invalid";
export class FormError extends Error {
  constructor(readonly reason: FormErrorReason) {
    super(`Form request refused: ${reason}`);
  }
}

const reasons = { "40001": "stale", "55000": "closed", "42501": "access", "22023": "invalid" } as const;
const databaseError = z.object({ code: z.enum(["40001", "55000", "42501", "22023"]) });

async function translated<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const known = databaseError.safeParse(error);
    if (known.success) throw new FormError(reasons[known.data.code]);
    throw error;
  }
}

export async function listParentForms(): Promise<ParentFormRow[]> {
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return translated(async () => z.array(listRow).parse(await sql`SELECT * FROM portal.list_parent_forms(${userId})`));
}

export async function readParentForm(childId: string, form: FormKey): Promise<ParentForm> {
  const child = uuid.parse(childId);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return translated(async () => {
    const rows = await sql`SELECT * FROM portal.read_parent_form(${userId},${child},${form})`;
    return formRow.parse(rows[0]);
  });
}

export async function saveFormDraft(childId: string, form: FormKey, draft: Answers, expectedRevision: string): Promise<string> {
  const child = uuid.parse(childId);
  const expected = revision.parse(expectedRevision);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return translated(async () => {
    const rows = await sql`SELECT portal.save_form_draft(${userId},${child},${form},${JSON.stringify(draft)}::jsonb,${expected}) AS result`;
    return revision.parse(rows[0]?.result);
  });
}

export async function submitForm(input: {
  childId: string;
  definition: FormDefinition;
  answers: Answers;
  signedName: string | null;
  expectedRevision: string;
  requestId: string;
}): Promise<void> {
  const child = uuid.parse(input.childId);
  const expected = revision.parse(input.expectedRevision);
  const request = uuid.parse(input.requestId);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  await translated(async () => {
    await sql`SELECT portal.submit_form(${userId},${child},${input.definition.key},${JSON.stringify(input.definition)}::jsonb,${JSON.stringify(input.answers)}::jsonb,${input.signedName},${expected},${request})`;
  });
}
