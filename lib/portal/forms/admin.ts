import "server-only";
import { z } from "zod";
import { requirePortalIdentity } from "../access";
import { portalDatabase } from "../database";
import { formKeys } from "./definition";
import { submissionRow } from "./safety";

const uuid = z.uuid();
const statusRow = z.object({
  child_id: uuid,
  family_id: uuid,
  family_name: z.string().nullable(),
  child_name: z.string(),
  form: z.enum(formKeys),
  submitted_at: z.union([z.date(), z.iso.datetime({ offset: true })]).nullable()
    .transform((value) => (value === null ? null : new Date(value).toISOString())),
  has_draft: z.boolean(),
});
const link = z.string().trim().max(500).regex(/^https:\/\/\S+$/);
export const gateInput = z.discriminatedUnion("open", [
  z.object({ open: z.literal(true), privacyUrl: link, termsUrl: link }),
  z.object({ open: z.literal(false) }),
]);
export const idSeenInput = z.object({ submissionId: uuid, index: z.number().int().min(0).max(100), seen: z.boolean() }).strict();

export async function listAdminForms() {
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return z.array(statusRow).parse(await sql`SELECT * FROM portal.list_admin_forms(${userId})`);
}

/** The database records every call, so only read when the record is about to be shown. */
export async function readAdminChildForms(childId: string) {
  const child = uuid.parse(childId);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return z.array(submissionRow).parse(await sql`SELECT * FROM portal.read_admin_child_forms(${userId},${child}::uuid)`);
}

export async function writeFormsGate(input: unknown): Promise<void> {
  const value = gateInput.parse(input);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  await sql`SELECT portal.set_forms_gate(${userId},${value.open},${value.open ? value.privacyUrl : null},${value.open ? value.termsUrl : null})`;
}

export async function writeCollectorIdSeen(input: unknown): Promise<void> {
  const value = idSeenInput.parse(input);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  await sql`SELECT portal.set_collector_id_seen(${userId},${value.submissionId}::uuid,${value.index}::integer,${value.seen})`;
}
