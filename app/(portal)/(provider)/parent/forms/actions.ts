"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { childMessages, failureMessages, isSignedName, type ChildReason, type ChildState, type FailureReason, type SaveResult, type SignResult } from "@/components/portal/forms/parent/logic";
import { requireActionActor, type ActionActor } from "@/lib/portal/action-actor";
import { ChildError, addOwnChild, renameChild } from "@/lib/portal/children";
import { parseDraft, parseSubmission, type Answers } from "@/lib/portal/forms/answers";
import { familyForms, formKeys, signatureConfirmation, type FormKey } from "@/lib/portal/forms/definition";
import { getFormsGate } from "@/lib/portal/forms/gate";
import { FormError, readParentForm, saveFormDraft, submitForm } from "@/lib/portal/forms/parent";
import { uuid } from "@/lib/portal/learning-schemas";

export type FormTarget = { childId: string; form: FormKey; version: string };

const targetSchema = z.object({ childId: uuid, form: z.enum(formKeys), version: z.string().max(20) }).strict();
const revisionSchema = z.string().regex(/^(0|[1-9]\d{0,18})$/);
const signSchema = z.object({
  answers: z.record(z.string(), z.unknown()),
  expectedRevision: revisionSchema,
  requestId: uuid,
  signedName: z.string().max(500),
  confirmed: z.boolean(),
  parentalConfirmed: z.boolean(),
  privacyUrl: z.string().max(500).nullable(),
  termsUrl: z.string().max(500).nullable(),
}).strict();

function failure(reason: FailureReason) {
  return { ok: false as const, reason, message: failureMessages[reason] };
}

function refused(error: unknown) {
  return failure(error instanceof FormError ? error.reason : error instanceof z.ZodError ? "invalid" : "failed");
}

const isParent = (actor: ActionActor) => requireActionActor(actor, "parent").then(() => true, () => false);

/** A stale write with no draft but a submission means an earlier signature landed, not that another tab is typing. */
async function refusedWrite(error: unknown, childId: string, form: FormKey) {
  if (!(error instanceof FormError && error.reason === "stale")) throw error;
  const current = await readParentForm(childId, form);
  if (!current.draft_answers && current.submitted_at) return failure("signed");
  throw error;
}

/** The stored revision when an earlier save landed but its reply was lost, so this is not another tab's work. */
async function alreadySaved(childId: string, form: FormKey, draft: Answers) {
  const current = await readParentForm(childId, form);
  return current.draft_answers && JSON.stringify(parseDraft(familyForms[form], current.draft_answers)) === JSON.stringify(draft)
    ? current.draft_revision
    : null;
}

export async function saveDraft(actor: ActionActor, target: FormTarget, answers: unknown, expectedRevision: string): Promise<SaveResult> {
  if (!(await isParent(actor))) return failure("access");
  try {
    const { childId, form, version } = targetSchema.parse(target);
    const definition = familyForms[form];
    if (version !== definition.version) return failure("version");
    const draft = parseDraft(definition, answers);
    let revision: string;
    try {
      revision = await saveFormDraft(childId, form, draft, revisionSchema.parse(expectedRevision));
    } catch (error) {
      if (!(error instanceof FormError && error.reason === "stale")) throw error;
      const landed = await alreadySaved(childId, form, draft);
      if (!landed) return await refusedWrite(error, childId, form);
      revision = landed;
    }
    // No revalidatePath here: it would re-render the page being typed into.
    return { ok: true, revision };
  } catch (error) {
    return refused(error);
  }
}

export async function signForm(actor: ActionActor, target: FormTarget, input: unknown): Promise<SignResult> {
  if (!(await isParent(actor))) return failure("access");
  try {
    const { childId, form, version } = targetSchema.parse(target);
    const definition = familyForms[form];
    if (version !== definition.version) return failure("version");
    const value = signSchema.parse(input);
    const gate = await getFormsGate();
    if (!gate) return failure("failed");
    if (value.privacyUrl !== gate.privacyUrl || value.termsUrl !== gate.termsUrl) return failure("version");
    const submission = parseSubmission(definition, value.answers);
    const errors = submission.ok ? {} : { ...submission.errors };
    const signedName = definition.signature ? value.signedName.trim() : null;
    if (signedName !== null) {
      if (!isSignedName(signedName)) errors.signedName = "Type your full name";
      if (!value.confirmed) errors.confirmed = "Tick the box to confirm your answers.";
      if (signatureConfirmation(definition) && !value.parentalConfirmed) errors.parentalConfirmed = "Tick the box to confirm you have parental responsibility.";
    }
    if (!submission.ok || Object.keys(errors).length) {
      return { ok: false, reason: "invalid", message: "Check the answers listed below.", errors };
    }
    try {
      await submitForm({ childId, definition, answers: submission.answers, signedName, expectedRevision: value.expectedRevision, requestId: value.requestId });
    } catch (error) {
      return await refusedWrite(error, childId, form);
    }
    revalidatePath("/parent");
    revalidatePath("/parent/forms");
    revalidatePath(`/parent/forms/${childId}/${form}`);
    revalidatePath("/admin/forms");
    revalidatePath(`/admin/forms/${childId}`);
    return { ok: true };
  } catch (error) {
    return refused(error);
  }
}

const childFailure = (reason: ChildReason) => ({ ok: false as const, reason, message: childMessages[reason] });

/** `run` returns the ID of the child it changed. */
async function childAction(form: FormData, run: () => Promise<string>): Promise<ChildState> {
  try {
    await requireActionActor({ userId: form.get("actorUserId"), authSessionId: form.get("actorSessionId") }, "parent");
  } catch {
    return childFailure("access");
  }
  try {
    const childId = await run();
    revalidatePath("/parent");
    revalidatePath("/parent/forms");
    return { ok: true, childId };
  } catch (error) {
    return childFailure(error instanceof ChildError ? error.reason : "failed");
  }
}

export async function addChild(_previous: ChildState, form: FormData): Promise<ChildState> {
  return childAction(form, () => addOwnChild({ familyId: form.get("familyId"), name: form.get("name") }));
}

export async function changeChildName(_previous: ChildState, form: FormData): Promise<ChildState> {
  return childAction(form, async () => {
    const childId = String(form.get("childId"));
    await renameChild({ childId, name: form.get("name") });
    return childId;
  });
}
