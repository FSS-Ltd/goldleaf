import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import {
  namedTag,
  type Collection, type Person, type SafetyFact, type SafetyGroup, type SafetySource,
} from "@/lib/portal/forms/safety";
import { missingBox, muted, sectionHeading, telHref, ukDay } from "./format";
import { IdSeen, type SaveIdSeen } from "./IdSeen";
import { Password } from "./Password";

const missing = `${missingBox} !p-3 print:!p-2`;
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

/** "Grandmother, 07700 900002" on one line. */
function ContactLine({ person, children }: { person: Person; children?: ReactNode }) {
  const parts = [
    person.relationship && <>{person.relationship}</>,
    person.mobile && <><span className="sr-only">Mobile </span><Tel value={person.mobile} /></>,
    person.otherPhone && <><span className="sr-only">Other phone </span><Tel value={person.otherPhone} /></>,
  ].filter(Boolean);
  return (
    <p className="-my-2 flex flex-wrap items-center gap-x-1.5 print:my-0">
      {children}
      {parts.map((part, index) => <span key={index}>{part}{index < parts.length - 1 && ","}</span>)}
    </p>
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

export function Collecting({ childName, restrictions, lists, save }: {
  childName: string;
  restrictions: SafetyFact;
  lists: Collection;
  save: SaveIdSeen;
}) {
  const { people, passwords, from } = lists;
  const listsDiffer = people.some((person) => person.namedBy.length < from.length);
  return (
    <section id="collecting" aria-labelledby="collecting-heading" className="mt-4 scroll-mt-4 rounded-[14px] border-2 border-[#8f4617] bg-white p-4 sm:p-6 print:mt-2 print:p-3">
      <h2 id="collecting-heading" className="mb-3 !text-xl !font-normal [overflow-wrap:anywhere] print:mb-2">Collecting {childName}</h2>
      <Restrictions fact={restrictions} />
      <h3 className="mt-5 border-b border-[#c9971c] pb-1 !text-xl !font-normal print:mt-2 print:break-after-avoid">May collect</h3>
      {from.length === 0 ? <p className={`mt-2 ${missing}`}>Emergency contacts and collection form not returned</p> : (
        <>
          {listsDiffer && <p className="mt-2">The parents&apos; lists are different. Check before releasing to someone named by one parent only.</p>}
          {people.length === 0 && <p className="mt-2">No adults listed.</p>}
          <ul className="divide-y divide-[#e3d7c3]">
            {people.map((person) => {
              const tag = namedTag(person.namedBy, from.length);
              return (
                <li key={`${person.ticks[0].submissionId}-${person.ticks[0].index}`} className="flex break-inside-avoid flex-col gap-2 py-3 [overflow-wrap:anywhere] sm:flex-row sm:items-center sm:justify-between sm:gap-4 print:flex-row print:items-start print:justify-between print:py-1">
                  <div className="min-w-0">
                    <p className={personName}>{person.name}</p>
                    <ContactLine person={person} />
                    {tag && <p className={`mt-1 text-sm ${muted} print:mt-0`}>{tag}</p>}
                  </div>
                  <IdSeen name={person.name} ticks={person.ticks} seen={person.seen} save={save} />
                </li>
              );
            })}
          </ul>
          <dl className="border-t border-[#e3d7c3]">
            {passwords.map((row) => (
              <div key={row.password} className="flex break-inside-avoid flex-wrap items-center gap-x-3 py-2 print:py-1">
                <dt className={`text-sm ${muted}`}>Collection password{passwords.length > 1 && `, ${signers(row.from)}`}</dt>
                <dd>{row.password ? <Password value={row.password} /> : "Left blank"}</dd>
              </div>
            ))}
          </dl>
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
  const alarm = group.concern && ["allergies", "firstAid", "emergencyTreatment"].includes(fact.key);
  return group.items.map((item, index) => fact.key === "allergies" && group.concern ? (
    <div key={index}>
      <p className="font-semibold">{item.title}</p>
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

export function Facts({ facts }: { facts: SafetyFact[] }) {
  return facts.map((fact) => {
    const allergy = fact.key === "allergies" && fact.groups.some((group) => group.concern);
    return (
      <Row
        key={fact.key}
        label={allergy ? <span className="flex items-center gap-1.5 text-red-800"><TriangleAlert size={16} className="shrink-0" aria-hidden="true" />Warning: {fact.title}</span> : fact.title}
      >
        {fact.missing && <p className={missing}>{fact.missing}</p>}
        {fact.differs && (
          <p>{allergy ? "Parents gave different answers. Plan for this allergy until you have checked." : "Parents gave different answers. Check both."}</p>
        )}
        {fact.groups.map((group, index) => (
          <div key={index} className={fact.differs ? "mt-1 border-l-2 border-[#e3d7c3] pl-3" : ""}>
            <Value fact={fact} group={group} />
            {/* Who and when only where it changes what you do; every form is attributed under Forms. */}
            {fact.differs || allergy || group.from.some((source) => source.removed || source.changed.length)
              ? <From from={group.from} />
              : null}
          </div>
        ))}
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
      <ul className="space-y-2 print:space-y-0">
        {contacts.map((person) => {
          const tag = namedTag(person.namedBy, from.length);
          return (
            <li key={`${person.name}|${person.mobile}`} className="break-inside-avoid">
              <ContactLine person={person}><span className="font-semibold">{person.name},</span></ContactLine>
              {tag && <p className={`mt-1 text-sm ${muted} print:mt-0`}>{tag}</p>}
            </li>
          );
        })}
      </ul>
    </Row>
  );
}
