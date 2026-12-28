import { CircleCheck, CircleDashed, PencilLine } from "lucide-react";
import Link from "next/link";
import { formKeys } from "@/lib/portal/forms/definition";
import type { ChildStatus, FamilyStatus } from "@/lib/portal/forms/safety";
import { card, shortTitles, ukDay } from "./format";

function Status({ entry }: { entry: ChildStatus["forms"][number] }) {
  const [Icon, words, tone] = entry.submittedAt
    ? [CircleCheck, <>Returned <span className="whitespace-nowrap">{ukDay(entry.submittedAt)}</span></>, ""]
    : entry.hasDraft
      ? [PencilLine, "Draft started", entry.form === "faith" ? "" : "font-medium"]
      : [CircleDashed, "Not returned", entry.form === "faith" ? "" : "font-medium"];
  return (
    <span className={`inline-flex items-start gap-1.5 text-sm ${tone}`}>
      <Icon size={16} className="mt-1 shrink-0" aria-hidden="true" />
      <span>{words}</span>
    </span>
  );
}

const ordered = (child: ChildStatus) => formKeys.flatMap((key) => child.forms.filter((entry) => entry.form === key));

function ChildLink({ child }: { child: ChildStatus }) {
  return (
    <Link href={`/admin/forms/${child.childId}`} prefetch={false} className="inline-flex min-h-11 items-center font-medium underline [overflow-wrap:anywhere]">
      {child.childName}
    </Link>
  );
}

export function StatusList({ families }: { families: FamilyStatus[] }) {
  const children = families.flatMap((family) => family.children);
  if (!children.length) return <p className="mt-6 text-sm">No children have been registered yet.</p>;
  const complete = children.filter((child) => child.complete).length;
  return (
    <>
      <p className="mt-3">
        {complete} of {children.length} {children.length === 1 ? "child has" : "children have"} all five required forms returned.
      </p>
      <div className="mt-6 space-y-6 lg:hidden">
        {families.map((family) => (
          <section key={family.familyId} aria-label={family.familyName}>
            <h2 className="!font-sans !text-base font-semibold">{family.familyName}</h2>
            <ul className="mt-2 space-y-3">
              {family.children.map((child) => (
                <li key={child.childId} className={card}>
                  <ChildLink child={child} />
                  <dl className="mt-2 divide-y divide-[#e3d7c3]">
                    {ordered(child).map((entry) => (
                      <div key={entry.form} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2">
                        <dt className="text-sm text-[#35594a]">{shortTitles[entry.form]}</dt>
                        <dd><Status entry={entry} /></dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-6 hidden overflow-x-auto rounded-[14px] border border-[#e3d7c3] bg-white lg:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Forms returned for each child, grouped by family</caption>
          <thead>
            <tr className="border-b border-[#e3d7c3] bg-[#f6eee2]">
              <th scope="col" className="px-3 py-3 text-sm font-semibold">Child</th>
              {formKeys.map((key) => <th key={key} scope="col" className="px-3 py-3 align-bottom text-sm font-semibold">{shortTitles[key]}</th>)}
            </tr>
          </thead>
          {families.map((family) => (
            <tbody key={family.familyId} className="border-b border-[#e3d7c3] last:border-0">
              <tr>
                <th scope="rowgroup" colSpan={formKeys.length + 1} className="px-3 pt-4 text-sm font-normal text-[#35594a]">{family.familyName}</th>
              </tr>
              {family.children.map((child) => (
                <tr key={child.childId}>
                  <th scope="row" className="px-3 py-2 text-left align-top text-sm"><ChildLink child={child} /></th>
                  {ordered(child).map((entry) => <td key={entry.form} className="px-3 py-4 align-top"><Status entry={entry} /></td>)}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </>
  );
}
