import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { ageFrom } from "@/lib/portal/forms/answers";
import type { FormKey } from "@/lib/portal/forms/definition";
import { allergyLine, childProfile, collectingName, collection, safetyFacts, type AdminSubmission } from "@/lib/portal/forms/safety";
import { ukDay } from "./format";
import { FormRecords } from "./FormRecord";
import type { SaveIdSeen } from "./IdSeen";
import { PrintButton } from "./PrintButton";
import { Collecting, Contacts, Facts, Section } from "./SafetyGlance";

/* Every character that could end the string or the style element becomes a CSS escape. */
const cssString = (value: string) => `"${value.replace(/[^\p{L}\p{N} ]/gu, (char) => `\\${char.codePointAt(0)!.toString(16)} `)}"`;

/* Strips the portal shell from paper without the shell needing to know about this page. */
const printCss = (childName: string) => `
@page {
  size: A4; margin: 14mm 12mm 12mm;
  @top-left { content: ${cssString(childName)}; font: 9pt sans-serif; }
  @top-right { content: "Page " counter(page) " of " counter(pages); font: 9pt sans-serif; }
}
html { font-size: 11px; }
body { background: #fff; font-size: 1rem; line-height: 1.35; }
:has(> #main) { min-height: 0; padding: 0; background: #fff; }
:has(> #main) > :not(#main) { display: none !important; }
#main { max-width: none; padding: 0 1px; }
html[data-safety] #forms { display: none; }
`;

const jumps = [["collecting", "Collecting"], ["health", "Health"], ["contacts", "Contacts"], ["forms", "Forms"]];

export function ChildRecord({ childName, familyId, familyName, submissions, drafts, today, save }: {
  childName: string;
  familyId: string;
  familyName: string;
  submissions: AdminSubmission[];
  drafts: FormKey[];
  today: Date;
  save: SaveIdSeen;
}) {
  const { dateOfBirth, preferredName } = childProfile(submissions);
  const [restrictions, ...facts] = safetyFacts(submissions);
  const lists = collection(submissions);
  const allergies = allergyLine(facts);
  const other = ["dietary", "photos"];
  return (
    <article className="max-w-3xl print:max-w-none">
      <style media="print">{printCss(childName)}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin/forms" prefetch={false} className="inline-flex min-h-11 items-center text-sm underline">Back to all forms</Link>
        <PrintButton />
      </div>
      <h1 className="mt-4 !text-[clamp(2rem,4vw,2.6rem)] [overflow-wrap:anywhere] print:mt-0 print:!text-2xl">{childName}</h1>
      <p className="mt-2 text-sm print:mt-0">
        {dateOfBirth ? `Age ${ageFrom(dateOfBirth, today)}` : "Date of birth not returned"}
        {preferredName && `. Likes to be called ${preferredName}`}
        <span className="hidden print:inline">. Printed <span data-print-date>{ukDay(today.toISOString())}</span></span>
      </p>
      {allergies && (
        <p>
          <a href="#health" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#9e2a2b] underline [overflow-wrap:anywhere] print:min-h-0">
            <TriangleAlert size={16} className="shrink-0" aria-hidden="true" />{allergies}
          </a>
        </p>
      )}
      <p className="text-sm print:hidden">
        <Link href={`/admin/families/${familyId}`} prefetch={false} className="inline-flex min-h-11 items-center underline">{familyName}</Link>
      </p>
      <nav aria-label="On this page" className="flex flex-wrap gap-1.5 print:hidden">
        {jumps.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-11 min-w-11 items-center justify-center px-2.5 text-sm underline first:pl-0">{label}</a>
        ))}
      </nav>
      <Collecting name={collectingName(childName, preferredName)} restrictions={restrictions} lists={lists} save={save} />
      <Section id="health" title="Health">
        <Facts facts={facts.filter((fact) => !other.includes(fact.key))} />
      </Section>
      <Section id="contacts" title="Contacts, food and photos">
        <Contacts lists={lists} />
        <Facts facts={facts.filter((fact) => other.includes(fact.key))} />
      </Section>
      <FormRecords all={submissions} drafts={drafts} />
    </article>
  );
}
