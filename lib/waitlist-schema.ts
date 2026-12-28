import { z } from "zod";
import { productIds } from "../content/products";

const emailMessage = "Please enter a valid email address";

export const waitlistSchema = z.object({
  email: z.string(emailMessage).trim().email(emailMessage).max(200),
  product: z.enum(productIds),
  consent: z.literal("on", { message: "Please tick the box so we can email you" }),
  company: z.string().max(0).optional().or(z.literal("")), // honeypot, must stay empty
});
