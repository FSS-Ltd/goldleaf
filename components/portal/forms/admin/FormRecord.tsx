import { ChevronDown } from "lucide-react";
import { familyForms, formKeys, type FormField, type FormKey } from "@/lib/portal/forms/definition";
import { displayAnswer } from "@/lib/portal/forms/answers";
import {
  changesFrom, latestBySigner, previousBySigner, submissionsOf,
  type AdminSubmission, type StoredField,
} from "@/lib/portal/forms/safety";
import { chevron, disclosure, missingBox, muted, sectionHeading, telHref, ukDay, ukMoment } from "./format";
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
          <h4 className="!font-sans !text-[1em] !font-normal underline decoration-[#c9971c] underline-offset-4">{section.title}</h4>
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
        <div className="border-t border-[#e3d7c3] pt-3 text-sm">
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

const signedLine = (submission: AdminSubmission) =>
  `${submission.signedName ? `Signed by ${submission.signedName}` : "Returned"}, ${ukDay(submission.submittedAt)}`;

function Chevron() {
  return <ChevronDown size={20} aria-hidden="true" className={chevron} />;
}

/** One signer's latest version, with their earlier ones at the end of it. */
function Current({ submission, all, title, heading }: { submission: AdminSubmission; all: AdminSubmission[]; title: string; heading: boolean }) {
  const earlier = submissionsOf(all, submission.form)
    .filter((other) => other.membershipId === submission.membershipId && other.id !== submission.id);
  return (
    <details data-current>
      <summary className={disclosure}>
        <span className="min-w-0 [overflow-wrap:anywhere]">
          {heading ? <h3 className="!text-[1em] !font-normal">{title}</h3> : <span className="sr-only">{title}. </span>}
          <span className={`block text-sm ${muted} print:hidden`}>{signedLine(submission)}</span>
        </span>
        <Chevron />
      </summary>
      <div className="pb-4 print:pb-2">
        <Signed submission={submission} all={all} />
        <Answers submission={submission} />
        {earlier.length > 0 && (
          <div className="mt-4 print:hidden">
            <p className={`text-sm ${muted}`}>Earlier versions</p>
            <div className="divide-y divide-[#e3d7c3] border-y border-[#e3d7c3]">
              {earlier.map((other) => (
                <details key={other.id}>
                  <summary className={`${disclosure} text-sm`}>
                    <span>Version {other.version}, {ukDay(other.submittedAt)}<span className="sr-only">: {title}</span></span>
                    <Chevron />
                  </summary>
                  <div className="pb-4">
                    <Signed submission={other} all={all} />
                    <Answers submission={other} />
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </details>
  );
}

function FormRow({ form, all, hasDraft }: { form: FormKey; all: AdminSubmission[]; hasDraft: boolean }) {
  const current = latestBySigner(all, form);
  const title = submissionsOf(all, form)[0]?.definition?.title ?? familyForms[form].title;
  if (!current.length) {
    return (
      <li className="break-inside-avoid py-2">
        <div className="border-l-4 border-dashed border-[#8a7a5c] pl-3">
          <h3 className="!text-[1em] !font-normal">{title}</h3>
          <p className={`text-sm ${muted}`}>Not returned{hasDraft && ". Draft started"}</p>
        </div>
      </li>
    );
  }
  if (current.length === 1) {
    return <li><Current submission={current[0]} all={all} title={title} heading /></li>;
  }
  return (
    <li className="pt-3">
      <h3 className="!text-[1em] !font-normal print:break-after-avoid">{title}</h3>
      <div className="divide-y divide-[#e3d7c3] pl-3">
        {current.map((submission) => <Current key={submission.id} submission={submission} all={all} title={title} heading={false} />)}
      </div>
    </li>
  );
}

export function FormRecords({ all, drafts }: { all: AdminSubmission[]; drafts: FormKey[] }) {
  return (
    <section id="forms" aria-labelledby="forms-heading" className="mt-8 scroll-mt-4 print:mt-0 print:break-before-page">
      <h2 id="forms-heading" className={sectionHeading}>Forms</h2>
      <ul className="divide-y divide-[#e3d7c3] border-b border-[#e3d7c3]">
        {formKeys.map((form) => <FormRow key={form} form={form} all={all} hasDraft={drafts.includes(form)} />)}
      </ul>
    </section>
  );
}
