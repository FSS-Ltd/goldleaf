import "server-only";
import { z } from "zod";
import { requirePortalIdentity } from "../access";
import { portalDatabase } from "../database";

const row = z.object({ open: z.boolean(), privacy_url: z.string().nullable(), terms_url: z.string().nullable() });
export type FormsGate = { open: boolean; privacyUrl: string | null; termsUrl: string | null };

/** null means the forms are unavailable, including before the migration is applied. */
export async function getFormsGate(): Promise<FormsGate | null> {
  const { userId } = await requirePortalIdentity();
  try {
    const sql = portalDatabase();
    const rows = await sql`SELECT * FROM portal.forms_gate(${userId})`;
    const gate = row.parse(rows[0]);
    return { open: gate.open, privacyUrl: gate.privacy_url, termsUrl: gate.terms_url };
  } catch {
    return null;
  }
}
