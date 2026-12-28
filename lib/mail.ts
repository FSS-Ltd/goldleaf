import { Resend } from "resend";
import { site } from "@/content/site";

/** One plain-text email to Goldleaf. Returns false if it did not send. Never logs the contents. */
export async function sendToGoldleaf(mail: { replyTo: string; subject: string; text: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return process.env.NODE_ENV !== "production"; // dev and e2e dry run
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.ENQUIRY_FROM_EMAIL ?? "Goldleaf Enquiries <onboarding@resend.dev>",
      to: process.env.ENQUIRY_TO_EMAIL ?? site.contactEmail,
      replyTo: mail.replyTo,
      subject: mail.subject.replace(/[\r\n]+/g, " "),
      text: mail.text,
    });
    return !error;
  } catch {
    return false;
  }
}
