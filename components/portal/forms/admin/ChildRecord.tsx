import Link from "next/link";
import { ageFrom } from "@/lib/portal/forms/answers";
import type { FormKey } from "@/lib/portal/forms/definition";
import { childProfile, safetyFacts, type AdminSubmission } from "@/lib/portal/forms/safety";
import { FormRecords } from "./FormRecord";
import { PrintButton } from "./PrintButton";
import { SafetyGlance } from "./SafetyGlance";

/* Strips the portal shell from paper without the shell needing to know about this page. */
const printCss = `
@page { size: A4; margin: 12mm; }
html { font-size: 13px; }
body { background: #fff; font-size: 1rem; }
:has(> #main) { min-height: 0; padding: 0; background: #fff; }
:has(> #main) > :not(#main) { display: none !important; }
#main { max-width: none; padding: 0; }
`;

export function ChildRecord({ childName, familyId, familyName, submissions, drafts, today, save }: {
  childName: string;
  familyId: string;
  familyName: string;
  submissions: AdminSubmission[];
  drafts: FormKey[];
  today: Date;
  save: (input: { submissionId: string; index: number; seen: boolean }) => Promise<{ ok: boolean }>;
}) {
  const { dateOfBirth, preferredName } = childProfile(submissions);
  return (
    <article className="max-w-3xl">
      <style media="print">{printCss}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin/forms" prefetch={false} className="inline-flex min-h-11 items-center text-sm underline">Back to all forms</Link>
        <PrintButton />
      </div>
      <h1 className="mt-4 !text-[clamp(2rem,4vw,2.6rem)] [overflow-wrap:anywhere] print:mt-0">{childName}</h1>
      <p className="mt-2 text-sm">
        {dateOfBirth ? `Age ${ageFrom(dateOfBirth, today)}` : "Date of birth not returned"}
        {preferredName && `. Likes to be called ${preferredName}`}
      </p>
      <p className="text-sm">
        <Link href={`/admin/families/${familyId}`} prefetch={false} className="inline-flex min-h-11 items-center underline print:no-underline">{familyName}</Link>
      </p>
      <SafetyGlance facts={safetyFacts(submissions)} />
      <FormRecords all={submissions} drafts={drafts} save={save} />
    </article>
  );
}
