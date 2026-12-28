import { TriangleAlert } from "lucide-react";
import type { CollectionList, SafetyDetail, SafetyFact, SafetyGroup, SafetyItem, SafetySource } from "@/lib/portal/forms/safety";
import { card, missingBox, muted, telHref, ukDay } from "./format";
import { IdSeen, type SaveIdSeen } from "./IdSeen";
import { Password } from "./Password";

const heading = "!font-sans !text-sm font-normal";
const missing = `mt-1 ${missingBox} !p-3 print:!p-2`;

function Tel({ value }: { value: string }) {
  return <a className="inline-flex min-h-11 min-w-11 items-center underline print:min-h-0" href={telHref(value)}>{value}</a>;
}

const signers = (from: SafetySource[]) =>
  from.map((source) => `${source.signedName}${source.removed ? " (access since removed)" : ""}`).join(" and ");

function Changed({ from }: { from: SafetySource[] }) {
  const changed = [...new Set(from.flatMap((source) => source.changed))];
  return changed.length > 0 && <p className="text-xs">Changed since their earlier version: {changed.join(", ")}</p>;
}

function From({ from }: { from: SafetySource[] }) {
  return (
    <>
      <p className={`text-xs ${muted}`}>
        From {from.map((source) => `${source.signedName}, ${ukDay(source.at)}${source.removed ? " (access since removed)" : ""}`).join("; ")}
      </p>
      <Changed from={from} />
    </>
  );
}

/** "Grandmother, 07700 900002" on one line. Labels stay for screen readers. */
function ContactLine({ details }: { details: SafetyDetail[] }) {
  return (
    <dl className="-my-2 flex flex-wrap items-center gap-x-1 print:my-0">
      {details.filter((detail) => detail.text).map((detail, index, list) => (
        <div key={detail.label} className="flex items-center">
          <dt className="sr-only">{detail.label}</dt>
          <dd>{detail.tel ? <Tel value={detail.text} /> : detail.text}{index < list.length - 1 && ","}</dd>
        </div>
      ))}
    </dl>
  );
}

function Restrictive({ fact, item }: { fact: string; item: SafetyItem }) {
  if (fact === "restrictions") {
    return (
      <p className="whitespace-pre-line text-lg font-semibold [overflow-wrap:anywhere] print:text-base">
        {item.details.length ? `Must not collect or have contact: ${item.details[0].text}` : item.title}
      </p>
    );
  }
  return (
    <div className="[overflow-wrap:anywhere]">
      <p className="text-lg font-semibold print:text-base">{item.title}</p>
      {item.details.map((detail) => (
        <p key={detail.label} className="whitespace-pre-line">
          <span className={muted}>{detail.label}: </span><span className="font-semibold">{detail.text}</span>
        </p>
      ))}
    </div>
  );
}

/** Restrictions and allergies: the restrictive answer governs, the other stays as a quiet line under it. */
function Governing({ fact, title, warning }: { fact: SafetyFact; title: string; warning: string }) {
  const concern = fact.groups.filter((group) => group.concern);
  const quiet = fact.groups.filter((group) => !group.concern);
  return (
    <div className="break-inside-avoid">
      <h3 className={concern.length ? "flex items-center gap-2 !font-sans !text-sm font-semibold text-red-800" : heading}>
        {concern.length > 0 && <TriangleAlert size={18} className="shrink-0" aria-hidden="true" />}
        {concern.length ? `Warning: ${title}` : title}
      </h3>
      {fact.missing && <p className={missing}>{fact.missing}</p>}
      {concern.map((group, index) => (
        <div key={index} className="mt-1">
          {group.items.map((item, position) => <Restrictive key={position} fact={fact.key} item={item} />)}
          <From from={group.from} />
        </div>
      ))}
      {concern.length > 0 && fact.differs && <p className="mt-1 font-medium">{warning}</p>}
      {quiet.map((group, index) => (
        <div key={index} className="mt-1">
          {concern.length ? (
            <>
              <p className={`text-sm ${muted}`}>{signers(group.from)} answered No on {group.from.map((source) => ukDay(source.at)).join(" and ")}</p>
              <Changed from={group.from} />
            </>
          ) : (
            <>
              <p>{group.items[0].title}</p>
              <From from={group.from} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function List({ list, attributed, save }: { list: CollectionList; attributed: boolean; save: SaveIdSeen }) {
  return (
    <div className={attributed ? "border-l-4 border-[#8f4617] pl-3" : ""}>
      {attributed && <h4 className={heading}>{signers(list.from)}&apos;s list</h4>}
      {list.people.length === 0 && <p>No adults listed.</p>}
      <ul className="divide-y divide-[#e3d7c3]">
        {list.people.map((person) => (
          <li key={person.ticks[0].index + person.ticks[0].submissionId} className="break-inside-avoid py-2 [overflow-wrap:anywhere] print:py-1">
            <p className="font-semibold">{person.name}</p>
            <ContactLine details={[{ label: "Relationship", text: person.relationship }, { label: "Mobile", text: person.mobile, tel: true }]} />
            <div className="mt-2 print:mt-0">
              <IdSeen name={person.name} ticks={person.ticks} seen={person.seen} save={save} />
            </div>
          </li>
        ))}
      </ul>
      <div className="break-inside-avoid">
        <p className={`text-sm ${muted}`}>Collection password</p>
        {list.password ? <Password value={list.password} /> : <p>Left blank</p>}
      </div>
      <div className="mt-1"><From from={list.from} /></div>
    </div>
  );
}

export function Collecting({ childName, restrictions, lists, save }: {
  childName: string;
  restrictions: SafetyFact;
  lists: CollectionList[];
  save: SaveIdSeen;
}) {
  return (
    <section id="collecting" aria-labelledby="collecting-heading" className="mt-4 scroll-mt-4 rounded-[14px] border-2 border-[#8f4617] bg-white p-4 sm:p-6 print:mt-2 print:p-3">
      <h2 id="collecting-heading" className="!text-xl [overflow-wrap:anywhere]">Collecting {childName}</h2>
      <div className="mt-3 space-y-4 print:mt-2 print:space-y-2">
        <Governing fact={restrictions} title="Contact restrictions" warning="Parents gave different answers. Treat this as in force until you have checked." />
        <div>
          <h3 className={heading}>Who may collect</h3>
          {lists.length === 0 && <p className={missing}>Emergency contacts and collection form not returned</p>}
          {lists.length > 1 && <p className="font-medium">Parents gave different collection lists or passwords. Check both.</p>}
          <div className="mt-1 space-y-4 print:grid print:grid-cols-2 print:gap-x-6 print:space-y-0">
            {lists.map((list) => <List key={list.people[0]?.ticks[0].submissionId ?? list.from[0].signedName} list={list} attributed={lists.length > 1} save={save} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

const people = new Set(["emergency"]);

function Group({ fact, group }: { fact: string; group: SafetyGroup }) {
  return (
    <div>
      <ul className={people.has(fact) ? "space-y-1" : ""}>
        {group.items.map((item, index) => (
          <li key={index} className="[overflow-wrap:anywhere]">
            {people.has(fact) ? (
              <>
                <p className="font-semibold">{item.title}</p>
                <ContactLine details={item.details} />
              </>
            ) : (
              <p className={`whitespace-pre-line ${group.concern && fact !== "photos" ? "font-medium" : ""}`}>{item.title}</p>
            )}
          </li>
        ))}
      </ul>
      <From from={group.from} />
    </div>
  );
}

function Fact({ fact }: { fact: SafetyFact }) {
  if (fact.key === "allergies") {
    return <Governing fact={fact} title="Allergies" warning="Parents gave different answers. Plan for this allergy until you have checked." />;
  }
  return (
    <div className="break-inside-avoid">
      <h3 className={heading}>{fact.title}</h3>
      {fact.missing ? <p className={missing}>{fact.missing}</p> : (
        <>
          {fact.differs && <p className="font-medium">Parents gave different answers. Check both.</p>}
          {fact.groups.length === 0 && <p>Nothing recorded.</p>}
          <div className="space-y-1.5">
            {fact.groups.map((group, index) => (
              <div key={index} className={fact.groups.length > 1 ? "border-l-4 border-[#e3d7c3] pl-3" : ""}>
                <Group fact={fact.key} group={group} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function FactSection({ id, title, facts }: { id: string; title: string; facts: SafetyFact[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`mt-4 scroll-mt-4 ${card} !p-4 sm:!p-6 print:mt-2 print:!p-3`}>
      <h2 id={`${id}-heading`} className="!text-xl print:break-after-avoid">{title}</h2>
      <div className="mt-2 space-y-4 print:columns-2 print:gap-x-6 print:space-y-2">
        {facts.map((fact) => <Fact key={fact.key} fact={fact} />)}
      </div>
    </section>
  );
}
