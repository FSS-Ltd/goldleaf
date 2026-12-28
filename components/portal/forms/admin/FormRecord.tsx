import { familyForms, formKeys, type FormField, type FormKey } from "@/lib/portal/forms/definition";
import { displayAnswer } from "@/lib/portal/forms/answers";
import {
  changesFrom, collectorsOf, latestBySigner, previousBySigner, submissionsOf,
  type AdminSubmission, type StoredField,
} from "@/lib/portal/forms/safety";
import { card, missingBox, telHref, ukMoment } from "./format";
import { IdSeen } from "./IdSeen";
import { Password } from "./Password";

type Save = (input: { submissionId: string; index: number; seen: boolean }) => Promise<{ ok: boolean }>;
type Simple = Exclude<StoredField, { kind: "rows" }>;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const visible = (field: StoredField, answers: Record<string, unknown>) =>
  !field.showIf || answers[field.showIf.field] === field.showIf.equals;

function Value({ field, value }: { field: Simple; value: unknown }) {
  if (value === undefined || value === "") return <span className="text-[#35594a]">Left blank</span>;
  if (field.id === "password") return <Password value={String(value)} />;
  if (field.kind === "tel" && typeof value === "string") {
    return <a className="inline-flex min-h-11 items-center underline print:min-h-0" href={telHref(value)}>{value}</a>;
  }
  // Stored fields carry no options; displayAnswer only reads the kind and value.
  return <>{displayAnswer(field as FormField, value)}</>;
}

function Answer({ field, value }: { field: Simple; value: unknown }) {
  return (
    <div className="break-inside-avoid">
      <dt className="text-sm text-[#35594a]">{field.label}</dt>
      <dd className="whitespace-pre-line [overflow-wrap:anywhere]"><Value field={field} value={value} /></dd>
    </div>
  );
}

function LinkAtSigning({ label, href }: { label: string; href: string }) {
  return (
    <>
      <a className="inline-flex min-h-11 items-center underline print:hidden" href={href}>{label}</a>
      <span className="hidden [overflow-wrap:anywhere] print:block">{label}: {href}</span>
    </>
  );
}

function Links({ submission }: { submission: AdminSubmission }) {
  if (!submission.privacyUrl || !submission.termsUrl) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-4 text-sm print:block">
      <span className="text-[#35594a] print:block">Privacy notice and terms at the time of signing</span>
      <LinkAtSigning label="Privacy notice" href={submission.privacyUrl} />
      <LinkAtSigning label="Terms and conditions" href={submission.termsUrl} />
    </p>
  );
}

function Signed({ submission, all }: { submission: AdminSubmission; all: AdminSubmission[] }) {
  const previous = previousBySigner(all, submission);
  const changed = previous ? changesFrom(previous, submission) : [];
  return (
    <div className="text-sm">
      <p className="font-medium">
        {submission.signedName ? `Signed by ${submission.signedName} on` : "Returned on"} {ukMoment(submission.submittedAt)}
      </p>
      <p className="text-[#35594a]">
        Version {submission.version}
        {!submission.signerActive && ". Access since removed"}
      </p>
      {changed.length > 0 && <p className="font-semibold">Changed since version {previous?.version}: {changed.join(", ")}</p>}
    </div>
  );
}

/** Renders the wording stored with this signature, never today's definition. */
function Answers({ submission, idOnCard }: { submission: AdminSubmission; idOnCard: boolean }) {
  const { definition, answers } = submission;
  if (!definition) return <p className={`mt-3 ${missingBox}`}>This version can&apos;t be displayed.</p>;
  return (
    <div className="mt-2 space-y-5">
      <Links submission={submission} />
      {definition.intro && <p className="text-sm">{definition.intro}</p>}
      {definition.sections.map((section) => (
        <section key={section.id}>
          <h3 className="!font-sans !text-base font-semibold">{section.title}</h3>
          {section.intro && <p className="mt-1 text-sm">{section.intro}</p>}
          <dl className="mt-2 space-y-3 print:grid print:grid-cols-2 print:gap-x-6 print:gap-y-2 print:space-y-0">
            {section.fields.filter((field) => visible(field, answers)).map((field) => {
              if (field.kind !== "rows") return <Answer key={field.id} field={field} value={answers[field.id]} />;
              const value = answers[field.id];
              const rows = Array.isArray(value) ? value.filter(isRecord) : [];
              return (
                <div key={field.id} className="print:col-span-2">
                  {/* Still announced when it only repeats the heading above. */}
                  <dt className={field.label === section.title ? "sr-only" : "text-sm text-[#35594a]"}>{field.label}</dt>
                  <dd>
                    {rows.length === 0 ? "Left blank" : (
                      <ol className="mt-1 space-y-3 print:grid print:grid-cols-2 print:gap-x-6 print:gap-y-2 print:space-y-0">
                        {rows.map((row, index) => (
                          <li key={index} className="break-inside-avoid border-l-2 border-[#e3d7c3] pl-3">
                            <p className="text-xs font-semibold first-letter:uppercase">{field.rowLabel} {index + 1}</p>
                            <dl className="mt-1 space-y-2">
                              {field.columns.map((column) => <Answer key={column.id} field={column} value={row[column.id]} />)}
                            </dl>
                            {field.id === "collectors" && !idOnCard && (
                              <p className="mt-2 text-sm font-medium">{submission.idSeen.includes(index) ? "Photo ID seen" : "Photo ID not seen"}</p>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
      {definition.notes && (
        <div className="text-sm">
          {definition.notesTitle && <p className="font-semibold">{definition.notesTitle}</p>}
          {definition.notes.map((note) => <p key={note} className="mt-1">{note}</p>)}
        </div>
      )}
      {(definition.declaration || definition.confirmation) && (
        <div className="rounded-lg bg-[#f6eee2] p-4 text-sm print:bg-white print:p-0">
          {definition.declaration && (
            <>
              <p className="font-semibold">Declaration</p>
              <p className="mt-1">{definition.declaration}</p>
            </>
          )}
          {definition.confirmation && <p className="mt-2 font-medium">Confirmed: {definition.confirmation}</p>}
        </div>
      )}
    </div>
  );
}

/** ID is checked against each signer's latest collection list, outside the folded form. */
function IdChecks({ submission, save }: { submission: AdminSubmission; save: Save }) {
  const collectors = collectorsOf(submission);
  if (!collectors.length) return null;
  return (
    <fieldset className="mt-3 break-inside-avoid">
      <legend className="text-sm text-[#35594a]">Adults on {submission.signedName ?? "this signer"}&apos;s list</legend>
      {collectors.map((person) => (
        <IdSeen key={`${submission.id}-${person.index}`} name={person.name} submissionId={submission.id} index={person.index} seen={person.idSeen} save={save} />
      ))}
    </fieldset>
  );
}

function FormCard({ form, all, hasDraft, save }: { form: FormKey; all: AdminSubmission[]; hasDraft: boolean; save: Save }) {
  const [newest, ...rest] = submissionsOf(all, form);
  const current = new Set(latestBySigner(all, form).map((submission) => submission.id));
  const heading = `form-${form}`;
  const title = newest?.definition?.title ?? familyForms[form].title;
  if (!newest) {
    return (
      <section aria-labelledby={heading} className={missingBox}>
        <h2 id={heading} className="!text-xl">{title}</h2>
        <p className="mt-2 font-medium">Not returned{hasDraft && ". Draft started"}</p>
      </section>
    );
  }
  // Newest first, so the card's own version leads.
  const checks = form === "collection" ? [newest, ...rest].filter((submission) => current.has(submission.id)) : [];
  const fold = "mt-3 rounded-lg border border-[#e3d7c3] px-4 print:border-0 print:px-0";
  const summary = "min-h-12 cursor-pointer py-3 text-sm font-medium";
  return (
    <section aria-labelledby={heading} className={`${card} print:border-0 print:border-t print:p-0 print:pt-4`}>
      <h2 id={heading} className="!text-xl print:break-after-avoid">{title}</h2>
      <div className="mt-2"><Signed submission={newest} all={all} /></div>
      {checks.map((submission) => <IdChecks key={submission.id} submission={submission} save={save} />)}
      <details data-current className={fold}>
        <summary className={`${summary} print:hidden`}>Read the full form<span className="sr-only">: {title}</span></summary>
        <div className="pb-4 print:pb-0"><Answers submission={newest} idOnCard={checks.length > 0} /></div>
      </details>
      {rest.map((submission) => {
        const latest = current.has(submission.id);
        return (
          <details key={submission.id} data-current={latest || undefined} className={`${fold} ${latest ? "" : "print:hidden"}`}>
            <summary className={summary}>
              {latest ? "Another signer's current version" : "Earlier version"}: version {submission.version}
              {submission.signedName && `, ${submission.signedName}`}
            </summary>
            <div className="pb-4 print:pb-0">
              <Signed submission={submission} all={all} />
              <Answers submission={submission} idOnCard={latest && checks.length > 0} />
            </div>
          </details>
        );
      })}
    </section>
  );
}

export function FormRecords({ all, drafts, save }: { all: AdminSubmission[]; drafts: FormKey[]; save: Save }) {
  return (
    <div className="mt-6 space-y-6">
      {formKeys.map((form) => <FormCard key={form} form={form} all={all} hasDraft={drafts.includes(form)} save={save} />)}
    </div>
  );
}
