import Link from "next/link";
import type { ListRow } from "./FormList";
import { requiredFormCount, returnedCount } from "./logic";

export function FormsCard({ open, rows }: { open: boolean; rows: ListRow[] }) {
  if (!rows.length || (!open && !rows.some((row) => row.own_submitted_at))) return null;
  const children = [...new Set(rows.map((row) => row.child_id))];
  const left = children.reduce(
    (total, id) => total + requiredFormCount - returnedCount(rows.filter((row) => row.child_id === id)),
    0,
  );
  return (
    <section className="rounded-[18px] border border-[#d8c9ad] bg-[#f6eee2] p-5 sm:p-8">
      <h2 className="!text-xl sm:!text-2xl">Family forms</h2>
      <p className="mt-3 text-sm">
        {!open ? "View the forms you have returned." : left === 0 ? "All forms returned." : `${left} ${left === 1 ? "form" : "forms"} still to return.`}
      </p>
      <Link href="/parent/forms" prefetch={false} className="mt-3 inline-flex min-h-12 items-center text-sm font-semibold underline underline-offset-4">
        {open && left > 0 ? "Fill in your forms" : "View forms"}
      </Link>
    </section>
  );
}
