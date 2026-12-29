"use server";

import { enquiryMail, fieldErrors, formDataToObject, parseEnquiry, type FieldErrors } from "@/lib/enquiry-schema";
import { sendToGoldleaf } from "@/lib/mail";

export type EnquiryState =
  | { status: "idle" }
  | { status: "success"; earlyYears?: boolean }
  | { status: "error"; errors: FieldErrors; message?: string; values: Record<string, string> };

export async function sendEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const raw = formDataToObject(formData);

  // Honeypot: bots fill this. Pretend it worked, send nothing.
  if (raw.company) return { status: "success" };

  const parsed = parseEnquiry(raw);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values: raw };

  const sent = await sendToGoldleaf({ replyTo: parsed.data.email, ...enquiryMail(parsed.data) });
  if (!sent) return { status: "error", errors: {}, values: raw, message: "send-failed" };
  return { status: "success", earlyYears: "days" in parsed.data };
}
