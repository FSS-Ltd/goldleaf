import Link from "next/link";
import { site } from "../../../../content/site";
import type { ListRow } from "./FormList";
import { formsDueLine, requiredFormCount, requiredLeft, toReturn } from "./logic";

/** `noChild` comes from the family's children, so a failed forms list never reads as "no child". */
export function FormsCard({ open, rows, noChild = false }: { open: boolean; rows: ListRow[]; noChild?: boolean }) {
  if (open && noChild) {
    const due = formsDueLine(site.familyFormsDue, new Date(), requiredFormCount, 1);
    return (
      <section className="rounded-[18px] border border-[#d8c9ad] bg-[#f6eee2] p-5 sm:p-8">
        <h2 className="!text-xl sm:!text-2xl">Family forms</h2>
        <p className="mt-3 text-sm">There are six forms to fill in, one of them optional.</p>
        {due && <p className="mt-1 text-balance text-sm font-medium">{due}</p>}
        <Link href="/parent/forms" prefetch={false} className="btn btn-primary mt-4">Add your child</Link>
      </section>
    );
  }
  if (!rows.length || (!open && !rows.some((row) => row.own_submitted_at))) return null;
  const left = requiredLeft(rows);
  const due = open ? formsDueLine(site.familyFormsDue, new Date(), left, new Set(rows.map((row) => row.child_id)).size) : null;
  const children = toReturn(rows);
  const one = children.length === 1 ? children[0].left : null;
  const fill = open && left > 0;
  return (
    <section className="rounded-[18px] border border-[#d8c9ad] bg-[#f6eee2] p-5 sm:p-8">
      <h2 className="!text-xl sm:!text-2xl">Family forms</h2>
      {open && children.length > 1 ? (
        <ul className="mt-3 space-y-1 text-sm">
          {children.map((child) => (
            <li key={child.id} className="flex justify-between gap-3">
              <span className="min-w-0 [overflow-wrap:anywhere]">{child.name}</span>
              <span className="shrink-0">{child.left ? `${child.left} to return` : "All returned"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm">
          {!open ? "View the forms you have returned." : one ? `${one} ${one === 1 ? "form" : "forms"} still to return.` : "All forms returned."}
        </p>
      )}
      {due && <p className="mt-1 text-balance text-sm font-medium">{due}</p>}
      <Link href="/parent/forms" prefetch={false} className={fill ? "btn btn-primary mt-4" : "mt-3 inline-flex min-h-12 items-center text-sm font-semibold underline underline-offset-4"}>
        {fill ? "Fill in your forms" : "View forms"}
      </Link>
    </section>
  );
}
