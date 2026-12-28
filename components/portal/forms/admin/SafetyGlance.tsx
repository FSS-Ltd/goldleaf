import { TriangleAlert } from "lucide-react";
import type { SafetyDetail, SafetyFact, SafetyGroup, SafetyItem } from "@/lib/portal/forms/safety";
import { missingBox, telHref, ukDay } from "./format";

const loud = new Set(["allergies", "restrictions"]);
const people = new Set(["collectors", "emergency"]);

function Value({ detail }: { detail: SafetyDetail }) {
  return detail.tel
    ? <a className="inline-flex min-h-11 min-w-11 items-center underline print:min-h-0" href={telHref(detail.text)}>{detail.text}</a>
    : detail.text;
}

/** Name, then "Grandmother, 07700 900002" on one line. Labels stay for screen readers. */
function Person({ item }: { item: SafetyItem }) {
  const id = item.details.find((detail) => detail.label === "Photo ID");
  const rest = item.details.filter((detail) => detail !== id);
  return (
    <>
      <p className="font-medium">{item.title}</p>
      <dl className="-my-2 flex flex-wrap items-center gap-x-1 text-sm print:my-0">
        {rest.map((detail, index) => (
          <div key={detail.label} className="flex items-center">
            <dt className="sr-only">{detail.label}</dt>
            <dd><Value detail={detail} />{index < rest.length - 1 && ","}</dd>
          </div>
        ))}
      </dl>
      {id && <p className="text-sm text-[#35594a]">Photo ID {id.text.toLowerCase()}</p>}
    </>
  );
}

function Group({ fact, group }: { fact: string; group: SafetyGroup }) {
  const emphasised = loud.has(fact) && group.concern;
  const changed = [...new Set(group.from.flatMap((source) => source.changed))];
  return (
    <div>
      <ul className={fact === "photos" ? "text-sm" : "space-y-1"}>
        {group.items.map((item, index) => (
          <li key={index} className="[overflow-wrap:anywhere]">
            {people.has(fact) ? <Person item={item} /> : (
              <>
                <p className={`whitespace-pre-line ${emphasised ? "text-base font-semibold" : "font-medium"}`}>{item.title}</p>
                {item.details.length > 0 && (
                  <dl className="text-sm">
                    {item.details.map((detail) => (
                      <div key={detail.label}>
                        <dt className="inline text-[#35594a]">{detail.label}: </dt>
                        <dd className={`inline whitespace-pre-line ${emphasised ? "font-semibold" : ""}`}><Value detail={detail} /></dd>
                      </div>
                    ))}
                  </dl>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-[#35594a]">
        From {group.from.map((source) => `${source.signedName}, ${ukDay(source.at)}${source.removed ? " (access since removed)" : ""}`).join("; ")}
      </p>
      {changed.length > 0 && <p className="text-xs font-semibold">Changed since their earlier version: {changed.join(", ")}</p>}
    </div>
  );
}

export function SafetyGlance({ facts }: { facts: SafetyFact[] }) {
  return (
    <section aria-labelledby="safety-heading" className="mt-4 rounded-[14px] border-2 border-[#8f4617] bg-white p-4 sm:p-6 print:mt-3 print:p-4">
      <h2 id="safety-heading" className="!text-xl">Safety at a glance</h2>
      <div className="mt-1 divide-y divide-[#e3d7c3] text-[0.9375rem] leading-snug">
        {facts.map((fact) => {
          const alarming = loud.has(fact.key) && fact.groups.some((group) => group.concern);
          return (
            <div key={fact.key} className="py-2">
              <h3 className={`flex items-center gap-2 !font-sans !text-sm ${alarming ? "font-bold text-red-800" : "font-semibold"}`}>
                {alarming && <TriangleAlert size={18} className="shrink-0" aria-hidden="true" />}
                {alarming ? `Warning: ${fact.title}` : fact.title}
              </h3>
              {fact.missing ? (
                <p className={`mt-1 text-sm font-medium ${missingBox} !p-3`}>{fact.missing}</p>
              ) : (
                <>
                  {fact.differs && <p className="text-[0.8125rem] font-semibold">Signers gave different answers. Check both.</p>}
                  {fact.note && <p className="text-sm font-semibold">{fact.note}</p>}
                  {fact.groups.length === 0 && <p className="text-sm">Nothing recorded.</p>}
                  <div className="mt-1 space-y-1.5">
                    {fact.groups.map((group, index) => (
                      <div key={index} className={fact.groups.length > 1 ? "border-l-4 border-[#8f4617] pl-3" : ""}>
                        <Group fact={fact.key} group={group} />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
