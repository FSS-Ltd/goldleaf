import "server-only";
import { z } from "zod";
import { childReason, type ChildReason } from "../../components/portal/forms/parent/logic";
import { requirePortalIdentity } from "./access";
import { portalDatabase } from "./database";
import { childInput, childRow, ownChildInput, ownChildName, uuid, uuidResult, type Child } from "./learning-schemas";

export async function createChild(input: unknown): Promise<string> {
  const value = childInput.parse(input);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return uuidResult.parse(await sql`SELECT portal.create_child(${userId},${value.familyId},${value.name},${value.id}) AS result`)[0].result;
}
export class ChildError extends Error {
  constructor(readonly reason: ChildReason) {
    super(`Child request refused: ${reason}`);
  }
}

/** A parent adding their own child. The database decides whether they may. */
export async function addOwnChild(input: unknown): Promise<string> {
  const value = ownChildInput.safeParse(input);
  if (!value.success) throw new ChildError("invalid");
  const { userId } = await requirePortalIdentity();
  try {
    const sql = portalDatabase();
    return uuidResult.parse(await sql`SELECT portal.add_own_child(${userId},${value.data.familyId},${value.data.name}) AS result`)[0].result;
  } catch (error) {
    throw new ChildError(childReason(error));
  }
}
export async function listChildren(familyId: unknown): Promise<Child[]> {
  const family = uuid.parse(familyId);
  const { userId } = await requirePortalIdentity();
  const sql = portalDatabase();
  return z.array(childRow).parse(await sql`SELECT * FROM portal.list_children(${userId},${family})`);
}

/** A parent correcting the name of a child in their family. The database decides whether they may, and keeps the old name. */
export async function renameChild(input: unknown): Promise<void> {
  const value = ownChildName.safeParse(input);
  if (!value.success) throw new ChildError("invalid");
  const { userId } = await requirePortalIdentity();
  try {
    const sql = portalDatabase();
    await sql`SELECT portal.rename_child(${userId},${value.data.childId},${value.data.name})`;
  } catch (error) {
    throw new ChildError(childReason(error));
  }
}
