import { familyForms, formKeys, type FormField, type FormKey } from "@/lib/portal/forms/definition";
import { displayAnswer } from "@/lib/portal/forms/answers";
import {
  changesFrom, latestBySigner, previousBySigner, submissionsOf,
  type AdminSubmission, type StoredField,
} from "@/lib/portal/forms/safety";
import { card, missingBox, muted, telHref, ukMoment } from "./format";
import { Password } from "./Password";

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
      <p>
        {submission.signedName ? `Signed by ${submission.signedName} on` : "Returned on"} {ukMoment(submission.submittedAt)}
      </p>
      <p className="text-[#35594a]">
        Version {submission.version}
        {!submission.signerActive && ". Access since removed"}
      </p>
      {changed.length > 0 && <p>Changed since version {previous?.version}: {changed.join(", ")}</p>}
    </div>
  );
}

/** Renders the wording stored with this signature, never today's definition. */
function Answers({ submission }: { submission: AdminSubmission }) {
  const { definition, answers } = submission;
  if (!definition) return <p className={`mt-3 ${missingBox}`}>This version can&apos;t be displayed.</p>;
  return (
    <div className="mt-2 space-y-5">
      <Links submission={submission} />
      {definition.intro && <p className="text-sm">{definition.intro}</p>}
      {definition.sections.map((section) => (
        <section key={section.id}>
          <h4 className="!font-sans !text-base font-medium">{section.title}</h4>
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
                            <p className={`text-xs first-letter:uppercase ${muted}`}>{field.rowLabel} {index + 1}</p>
                            <dl className="mt-1 space-y-2">
                              {field.columns.map((column) => <Answer key={column.id} field={column} value={row[column.id]} />)}
                            </dl>
                            {field.id === "collectors" && (
                              <p className="mt-2 text-sm">{submission.idSeen.includes(index) ? "Photo ID seen" : "Photo ID not seen"}</p>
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
          {definition.notesTitle && <p className={muted}>{definition.notesTitle}</p>}
          {definition.notes.map((note) => <p key={note} className="mt-1">{note}</p>)}
        </div>
      )}
      {(definition.declaration || definition.confirmation) && (
        <div className="rounded-lg bg-[#f6eee2] p-4 text-sm print:bg-white print:p-0">
          {definition.declaration && (
            <>
              <p className={muted}>Declaration</p>
              <p className="mt-1">{definition.declaration}</p>
            </>
          )}
          {definition.confirmation && <p className="mt-2">Confirmed: {definition.confirmation}</p>}
        </div>
      )}
    </div>
  );
}

const fold = "mt-2 rounded-lg border border-[#e3d7c3] px-4 print:border-0 print:px-0";
const summary = "min-h-12 cursor-pointer py-3 text-sm";

function FormCard({ form, all, hasDraft }: { form: FormKey; all: AdminSubmission[]; hasDraft: boolean }) {
  const submissions = submissionsOf(all, form);
  const current = latestBySigner(all, form);
  const earlier = submissions.filter((submission) => !current.includes(submission));
  const heading = `form-${form}`;
  const title = submissions[0]?.definition?.title ?? familyForms[form].title;
  if (!submissions.length) {
    return (
      <section aria-labelledby={heading} className={`${missingBox} break-inside-avoid`}>
        <h3 id={heading} className="!text-lg">{title}</h3>
        <p className="mt-2">Not returned{hasDraft && ". Draft started"}</p>
      </section>
    );
  }
  return (
    <section aria-labelledby={heading} className={`${card} !p-4 sm:!p-6 print:border-0 print:border-t print:!p-0 print:!pt-3`}>
      <h3 id={heading} className="!text-lg print:break-after-avoid">{title}</h3>
      {current.length > 1 && <p className="mt-1 text-sm">Returned by {current.length === 2 ? "two" : current.length} parents</p>}
      {current.map((submission, index) => (
        <div key={submission.id} className={`mt-3 ${index ? "print:border-t print:border-[#e3d7c3] print:pt-3" : ""}`}>
          <Signed submission={submission} all={all} />
          <details data-current className={fold}>
            <summary className={`${summary} print:hidden`}>
              Read the full form<span className="sr-only">: {title}{submission.signedName && `, ${submission.signedName}`}</span>
            </summary>
            <div className="pb-4 print:pb-0"><Answers submission={submission} /></div>
          </details>
        </div>
      ))}
      {earlier.length > 0 && (
        <div className="mt-4 print:hidden">
          <p className={`text-sm ${muted}`}>Earlier versions</p>
          {earlier.map((submission) => (
            <details key={submission.id} className={fold}>
              <summary className={summary}>
                Version {submission.version}{submission.signedName && `, ${submission.signedName}`}<span className="sr-only">: {title}</span>
              </summary>
              <div className="pb-4">
                <Signed submission={submission} all={all} />
                <Answers submission={submission} />
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}

export function FormRecords({ all, drafts }: { all: AdminSubmission[]; drafts: FormKey[] }) {
  return (
    <section id="forms" aria-labelledby="forms-heading" className="mt-6 scroll-mt-4 space-y-4 print:mt-0 print:break-before-page">
      <h2 id="forms-heading" className="!text-xl print:break-after-avoid">Forms</h2>
      {formKeys.map((form) => <FormCard key={form} form={form} all={all} hasDraft={drafts.includes(form)} />)}
    </section>
  );
}
