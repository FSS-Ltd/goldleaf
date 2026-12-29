import { z } from "zod";

export const EARLY_AGES = ["2", "3", "4"] as const;
export const PRIMARY_AGES = ["5", "6", "7", "8", "9", "10", "11"] as const;

const ageMessage = { message: "Please choose your child's age" };

const shared = {
  name: z.string("Please enter your name").trim().min(2, "Please enter your name").max(100),
  email: z.string("Please enter a valid email address").trim().email("Please enter a valid email address").max(200),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  area: z.string("Please tell us your area or postcode district").trim().min(2, "Please tell us your area or postcode district").max(100),
  message: z.string().trim().max(1500).optional().or(z.literal("")),
  consent: z.literal("on", { message: "Please tick the box so we can reply to you" }),
  company: z.string().max(0).optional().or(z.literal("")), // honeypot, must stay empty
};

// Each schema drops unknown keys, so answers for the other age group are ignored.
const earlySchema = z.object({
  ...shared,
  childAge: z.enum(EARLY_AGES, ageMessage),
  days: z.enum(["1", "2", "3", "4", "5"], { message: "Please choose the days a week you would like" }),
  where: z.enum(["home", "church", "unsure"], { message: "Please choose where you would like sessions" }),
});

const subjectsMessage = "Please tell us the subjects needed, in 2 to 200 characters";
const primarySchema = z.object({
  ...shared,
  childAge: z.enum(PRIMARY_AGES, ageMessage),
  sessions: z.enum(["1", "2", "3", "4"], { message: "Please choose the sessions a week you would like" }),
  subjects: z.string(subjectsMessage).trim().min(2, subjectsMessage).max(200, subjectsMessage),
  schooling: z.enum(["home", "school"], { message: "Please choose home-educated or at school" }),
});

// Used only when the age is blank or invalid, so it reports the age and shared errors.
const noAgeSchema = z.object({ ...shared, childAge: z.enum([...EARLY_AGES, ...PRIMARY_AGES], ageMessage) });

export function parseEnquiry(raw: Record<string, string>) {
  if ((EARLY_AGES as readonly string[]).includes(raw.childAge)) return earlySchema.safeParse(raw);
  if ((PRIMARY_AGES as readonly string[]).includes(raw.childAge)) return primarySchema.safeParse(raw);
  // Always fails here: a valid age was handled above.
  return noAgeSchema.safeParse(raw) as ReturnType<typeof earlySchema.safeParse>;
}

export type Enquiry = z.infer<typeof earlySchema> | z.infer<typeof primarySchema>;

type FieldName = keyof z.infer<typeof earlySchema> | keyof z.infer<typeof primarySchema>;
export type FieldErrors = Partial<Record<FieldName, string>>;

const whereLabel = { home: "At our home", church: "At the church", unsure: "Not sure yet" } as const;
const schoolingLabel = { home: "Home-educated", school: "At school" } as const;
const count = (n: string, unit: string) => `${n} ${unit}${n === "1" ? "" : "s"}`;

/** Plain-text email to Goldleaf. */
export function enquiryMail(d: Enquiry): { subject: string; text: string } {
  const often = "days" in d ? count(d.days, "day") : count(d.sessions, "session");
  const answers =
    "days" in d
      ? [`Days a week: ${d.days}`, `Where: ${whereLabel[d.where]}`]
      : [`Sessions a week: ${d.sessions}`, `Subjects needed: ${d.subjects}`, `Schooling: ${schoolingLabel[d.schooling]}`];
  return {
    subject: `Goldleaf enquiry: age ${d.childAge}, ${often} a week`,
    text: [
      `New enquiry from ${d.name}`,
      `Email: ${d.email}`,
      `Phone: ${d.phone || "not given"}`,
      `Child's age: ${d.childAge}`,
      ...answers,
      `Area: ${d.area}`,
      "",
      d.message || "(no message)",
    ].join("\n"),
  };
}

export function formDataToObject(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as FieldName;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
