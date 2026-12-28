import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import {
  namedTag, oneParentOnly,
  type Collection, type SafetyFact, type SafetyGroup, type SafetySource,
} from "@/lib/portal/forms/safety";
import { missingBox, muted, sectionHeading, telHref, ukDay } from "./format";
import { IdSeen, type SaveIdSeen } from "./IdSeen";
import { Password } from "./Password";

const missing = `${missingBox} !p-3 print:!p-2`;
/* Gold surface with ink text is about 7:1. On paper it is a border and bold words, so it survives without backgrounds. */
const check = "rounded-lg bg-[#ecd081] px-3 py-1.5 text-sm text-[#06451d] print:border-2 print:border-[#7a5a0c] print:bg-white print:py-0.5 print:font-semibold print:text-black";
const personName = "font-display text-xl font-semibold leading-snug print:text-base";

function Tel({ value }: { value: string }) {
  return <a className="inline-flex min-h-11 min-w-11 items-center underline print:min-h-0 print:min-w-0" href={telHref(value)}>{value}</a>;
}

const signer = (source: SafetySource) => `${source.signedName}${source.removed ? " (access since removed)" : ""}`;
const signers = (from: SafetySource[]) => from.map(signer).join(" and ");
const whoAndWhen = (from: SafetySource[]) => from.map((source) => `${signer(source)}, ${ukDay(source.at)}`).join("; ");

function Changed({ from }: { from: SafetySource[] }) {
  const changed = [...new Set(from.flatMap((source) => source.changed))];
  return changed.length > 0 && <p className="text-sm">Changed since their earlier version: {changed.join(", ")}</p>;
}

function From({ from }: { from: SafetySource[] }) {
  return (
    <>
      <p className={`text-sm ${muted}`}>From {whoAndWhen(from)}</p>
      <Changed from={from} />
    </>
  );
}

/** The restriction, loud. Who said it sits underneath, outside the band. */
function Restrictions({ fact }: { fact: SafetyFact }) {
  if (fact.missing) return <p className={missing}>{fact.missing}</p>;
  const stated = fact.groups.filter((group) => group.concern && group.items[0].details.length);
  const rest = fact.groups.filter((group) => !stated.includes(group));
  return (
    <div className="break-inside-avoid">
      {stated.length > 0 && (
        <>
          <div className="rounded-lg bg-[#9e2a2b] px-4 py-3 text-white print:border-4 print:border-[#9e2a2b] print:bg-white print:py-2 print:font-semibold print:text-black">
            <h3 className="!font-sans !text-sm !font-normal print:!font-semibold">Must not collect or have contact</h3>
            {stated.map((group, index) => (
              <p key={index} className="mt-1 whitespace-pre-line text-xl font-semibold leading-snug [overflow-wrap:anywhere] print:text-base">
                {group.items[0].details[0].text}
              </p>
            ))}
          </div>
          <div className="mt-2">
            {stated.map((group, index) => (
              <div key={index}>
                <p className={`text-sm ${muted}`}>
                  {stated.length > 1 && `${index === 0 ? "First" : "Next"} account: `}{stated.length === 1 && "Said by "}{whoAndWhen(group.from)}
                </p>
                <Changed from={group.from} />
              </div>
            ))}
          </div>
        </>
      )}
      {stated.length > 0 && fact.differs && <p className="mt-1">Parents gave different answers. Treat this as in force until you have checked.</p>}
      {rest.map((group, index) => (
        <div key={index} className="mt-1">
          {stated.length > 0 && !group.concern ? (
            <>
              <p>{signers(group.from)} answered No on {group.from.map((source) => ukDay(source.at)).join(" and ")}</p>
              <Changed from={group.from} />
            </>
          ) : (
            <>
              <p className={group.concern ? "text-red-800" : ""}>{group.items[0].title}</p>
              <From from={group.from} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function Check({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p className={`flex items-start gap-1.5 ${check} ${className}`}>
      <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function Collecting({ name, restrictions, lists, save }: {
  name: string;
  restrictions: SafetyFact;
  lists: Collection;
  save: SaveIdSeen;
}) {
  const { people, passwords, from } = lists;
  const listsDiffer = people.some((person) => oneParentOnly(person, from.length));
  return (
    <section id="collecting" aria-labelledby="collecting-heading" className="mt-4 scroll-mt-4 rounded-[14px] border-2 border-[#8f4617] bg-white p-4 sm:p-6 print:mt-2 print:p-3">
      <h2 id="collecting-heading" className="mb-3 !text-xl !font-normal [overflow-wrap:anywhere] print:mb-2">Collecting {name}</h2>
      <Restrictions fact={restrictions} />
      {passwords.length > 0 && (
        <dl className="mt-3 border-y border-[#e3d7c3] print:mt-1 print:flex print:flex-wrap print:gap-x-8">
          {passwords.map((row) => (
            <div key={row.password} className="flex break-inside-avoid flex-wrap items-center gap-x-3 py-2 print:py-0.5">
              <dt className={`text-sm ${muted}`}>Collection password{passwords.length > 1 && `, ${signers(row.from)}`}</dt>
              <dd>{row.password ? <Password value={row.password} /> : "Left blank"}</dd>
            </div>
          ))}
        </dl>
      )}
      <h3 className="mt-5 border-b border-[#c9971c] pb-1 !text-xl !font-normal print:mt-2 print:break-after-avoid">May collect</h3>
      {from.length === 0 ? <p className={`mt-2 ${missing}`}>Emergency contacts and collection form not returned</p> : (
        <>
          {listsDiffer && <Check className="mt-2">The parents&apos; lists are different. Check before releasing to someone named by one parent only.</Check>}
          {people.length === 0 && <p className="mt-2">No adults listed.</p>}
          <ul className="divide-y divide-[#e3d7c3] print:grid print:grid-cols-2 print:gap-x-6 print:divide-y-0">
            {people.map((person) => {
              const tag = namedTag(person.namedBy, from.length);
              return (
                <li key={`${person.ticks[0].submissionId}-${person.ticks[0].index}`} className="flex break-inside-avoid flex-col items-start gap-2 py-3 [overflow-wrap:anywhere] sm:flex-row sm:items-center sm:justify-between sm:gap-4 print:flex-col print:items-start print:justify-start print:gap-0 print:py-1">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className={personName}>{person.name}</p>
                      {oneParentOnly(person, from.length) && <Check className="">One parent only: check first</Check>}
                    </div>
                    <p className="flex flex-wrap items-center gap-x-1.5">
                      {person.relationship && <span>{person.relationship}{person.mobile && ","}</span>}
                      {person.mobile && <span><span className="sr-only">Mobile </span><Tel value={person.mobile} /></span>}
                    </p>
                    {tag && <p className={`text-sm ${muted}`}>{tag}</p>}
                  </div>
                  <IdSeen name={person.name} ticks={person.ticks} seen={person.seen} save={save} />
                </li>
              );
            })}
          </ul>
          <From from={from} />
        </>
      )}
    </section>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-8 scroll-mt-4 print:mt-3">
      <h2 id={`${id}-heading`} className={sectionHeading}>{title}</h2>
      <dl className="mt-1">{children}</dl>
    </section>
  );
}

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid break-inside-avoid gap-x-4 py-2 sm:grid-cols-[11rem_minmax(0,1fr)] print:grid-cols-[11rem_minmax(0,1fr)] print:py-0.5">
      <dt className={`text-sm ${muted} sm:pt-0.5`}>{label}</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function Value({ fact, group }: { fact: SafetyFact; group: SafetyGroup }) {
  const alarm = group.concern && ["firstAid", "emergencyTreatment"].includes(fact.key);
  return group.items.map((item, index) => fact.key === "allergies" && group.concern ? (
    <div key={index}>
      <p className="text-xl font-semibold leading-snug print:text-base">{item.title}</p>
      {item.details.map((detail) => (
        <p key={detail.label} className="whitespace-pre-line"><span className={muted}>{detail.label}: </span>{detail.text}</p>
      ))}
    </div>
  ) : (
    <div key={index}>
      <p className={`whitespace-pre-line ${alarm ? "text-red-800" : ""}`}>{item.title}</p>
      {item.details.map((detail) => detail.tel && <p key={detail.label}><span className="sr-only">{detail.label} </span><Tel value={detail.text} /></p>)}
    </div>
  ));
}

function Groups({ fact, always }: { fact: SafetyFact; always?: boolean }) {
  const groups = fact.groups.map((group, index) => (
    <div key={index} className={fact.differs ? "mt-1 border-l-2 border-[#e3d7c3] pl-3" : ""}>
      <Value fact={fact} group={group} />
      {/* Who and when only where it changes what you do; every form is attributed under Forms. */}
      {always || fact.differs || group.from.some((source) => source.removed || source.changed.length)
        ? <From from={group.from} />
        : null}
    </div>
  ));
  // Differing answers sit side by side on paper, so the safety sheet stays on one page.
  return fact.differs ? <div className="print:grid print:grid-cols-2 print:gap-x-4">{groups}</div> : groups;
}

export function Facts({ facts }: { facts: SafetyFact[] }) {
  return facts.map((fact) => {
    if (fact.key === "allergies" && fact.groups.some((group) => group.concern)) {
      return (
        <div key={fact.key} className="my-2 break-inside-avoid rounded-lg border-2 border-[#9e2a2b] bg-white p-3 [overflow-wrap:anywhere] print:my-1 print:p-2">
          <dt className="flex items-center gap-1.5 text-sm text-[#9e2a2b]">
            <TriangleAlert size={16} className="shrink-0" aria-hidden="true" />Warning: {fact.title}
          </dt>
          <dd className="mt-1">
            {fact.differs && <p>Parents gave different answers. Plan for this allergy until you have checked.</p>}
            <Groups fact={fact} always />
          </dd>
        </div>
      );
    }
    return (
      <Row key={fact.key} label={fact.title}>
        {fact.missing && <p className={missing}>{fact.missing}</p>}
        {fact.differs && <p>Parents gave different answers. Check both.</p>}
        <Groups fact={fact} />
      </Row>
    );
  });
}

export function Contacts({ lists }: { lists: Collection }) {
  const { contacts, from } = lists;
  return (
    <Row label="Emergency contacts">
      {from.length === 0 && <p className={missing}>Emergency contacts and collection form not returned</p>}
      {from.length > 0 && contacts.length === 0 && <p>No contacts listed.</p>}
      <ul className="space-y-4 print:grid print:grid-cols-2 print:gap-x-4 print:gap-y-1 print:space-y-0">
        {contacts.map((person) => {
          const tag = namedTag(person.namedBy, from.length);
          return (
            <li key={`${person.name}|${person.mobile}`} className="break-inside-avoid">
              <p className="font-semibold">{person.name}</p>
              {person.relationship && <p>{person.relationship}</p>}
              {[["Mobile", person.mobile], ["Other phone", person.otherPhone]].map(([label, number]) => number && (
                <p key={label}><span className="sr-only">{label} </span><Tel value={number} /></p>
              ))}
              {tag && <p className={`text-sm ${muted}`}>{tag}</p>}
            </li>
          );
        })}
      </ul>
    </Row>
  );
}
