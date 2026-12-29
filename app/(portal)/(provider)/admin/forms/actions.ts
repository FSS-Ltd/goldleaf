"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActionActor, type ActionActor } from "@/lib/portal/action-actor";
import { gateInput, writeCollectorIdSeen, writeFormsGate } from "@/lib/portal/forms/admin";
import type { GateState } from "@/components/portal/forms/admin/GatePanel";

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export async function setFormsGate(previous: GateState, form: FormData): Promise<GateState> {
  const open = form.get("intent") === "open";
  const values = {
    privacyUrl: text(form, "privacyUrl").slice(0, 600),
    termsUrl: text(form, "termsUrl").slice(0, 600),
    approved: form.get("approved") === "on",
  };
  const failed = (message: string, errors: GateState["errors"] = {}): GateState =>
    ({ status: "error", message, errors, values, revision: previous.revision + 1 });
  const parsed = gateInput.safeParse({ open, ...(open ? values : {}) });
  const errors: GateState["errors"] = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "privacyUrl" || field === "termsUrl") errors[field] = "Enter a link that starts with https://";
    }
  }
  if (open && !values.approved) errors.approved = "Tick this once the privacy notice and Terms are approved";
  if (!parsed.success || Object.keys(errors).length) return failed("The forms are still closed. Check the fields below.", errors);
  try {
    await requireActionActor({ userId: form.get("actorUserId"), authSessionId: form.get("actorSessionId") }, "admin");
    await writeFormsGate(parsed.data);
  } catch {
    return failed("Could not save. Refresh the page and try again.");
  }
  revalidatePath("/admin/forms");
  revalidatePath("/parent");
  revalidatePath("/parent/forms");
  return {
    status: "success",
    message: open ? "Forms are now open to parents." : "Forms are now closed.",
    errors: {},
    revision: previous.revision + 1,
  };
}

export async function setCollectorIdSeen(actor: ActionActor, childId: string, input: unknown): Promise<{ ok: boolean }> {
  try {
    await requireActionActor(actor, "admin");
    const child = z.uuid().parse(childId);
    await writeCollectorIdSeen(input);
    revalidatePath(`/admin/forms/${child}`);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
