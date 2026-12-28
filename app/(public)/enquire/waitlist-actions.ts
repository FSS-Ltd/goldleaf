"use server";

import { products } from "@/content/products";
import { formDataToObject } from "@/lib/enquiry-schema";
import { sendToGoldleaf } from "@/lib/mail";
import { waitlistSchema } from "@/lib/waitlist-schema";

export type WaitlistState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; errors: { email?: string; consent?: string }; message?: "send-failed"; values: Record<string, string> };

export async function joinWaitlist(_prev: WaitlistState, formData: FormData): Promise<WaitlistState> {
  const raw = formDataToObject(formData);

  // Honeypot: bots fill this. Pretend it worked, send nothing.
  if (raw.company) return { status: "success" };

  const parsed = waitlistSchema.safeParse(raw);
  if (!parsed.success) {
    const found = parsed.error.flatten().fieldErrors;
    return { status: "error", errors: { email: found.email?.[0], consent: found.consent?.[0] }, values: raw };
  }
  const { email, product } = parsed.data;
  const { name } = products[product];

  const sent = await sendToGoldleaf({
    replyTo: email,
    subject: `Goldleaf waiting list: ${name}`,
    text: [`New waiting list sign-up for ${name}`, `Email: ${email}`, "", `Consented to emails about ${name}.`].join("\n"),
  });
  if (!sent) return { status: "error", errors: {}, values: raw, message: "send-failed" };
  return { status: "success" };
}
