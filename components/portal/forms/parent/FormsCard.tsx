import Link from "next/link";
import { site } from "../../../../content/site";
import type { ListRow } from "./FormList";
import { formsDueLine, requiredLeft } from "./logic";

export function FormsCard({ open, rows }: { open: boolean; rows: ListRow[] }) {
  if (!rows.length || (!open && !rows.some((row) => row.own_submitted_at))) return null;
  const left = requiredLeft(rows);
  const due = open ? formsDueLine(site.familyFormsDue, new Date(), left, new Set(rows.map((row) => row.child_id)).size) : null;
  const fill = open && left > 0;
  return (
    <section className="rounded-[18px] border border-[#d8c9ad] bg-[#f6eee2] p-5 sm:p-8">
      <h2 className="!text-xl sm:!text-2xl">Family forms</h2>
      <p className="mt-3 text-sm">
        {!open ? "View the forms you have returned." : left === 0 ? "All forms returned." : `${left} ${left === 1 ? "form" : "forms"} still to return.`}
      </p>
      {due && <p className="mt-1 text-balance text-sm font-medium">{due}</p>}
      <Link href="/parent/forms" prefetch={false} className={fill ? "btn btn-primary mt-4" : "mt-3 inline-flex min-h-12 items-center text-sm font-semibold underline underline-offset-4"}>
        {fill ? "Fill in your forms" : "View forms"}
      </Link>
    </section>
  );
}
