import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { site } from "../../../../content/site";
import { familyForms, formKeys, type FormKey } from "../../../../lib/portal/forms/definition";
import { formsDueLine, formStatus, nextAction, requiredFormCount, requiredLeft, returnedCount } from "./logic";
import { AddChild, type AddChildProps } from "./AddChild";
import { PackHeader } from "./PackHeader";
import { RenameChild, type RenameChildProps } from "./RenameChild";

export type ListRow = {
  child_id: string;
  child_name: string;
  form: FormKey;
  draft_updated_at: string | null;
  own_submitted_at: string | null;
  family_submitted_at: string | null;
};

const message = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";

function FormRow({ row, open, action, filled }: { row: ListRow; open: boolean; action: string | null; filled: boolean }) {
  const form = familyForms[row.form];
  const done = !!row.family_submitted_at;
  const status = formStatus(row.form, row);
  const fresh = status === "Not started";
  const linked = open || done;
  const content = (
    <>
      {done ? (
        <span>
          <Check className="size-6 text-[#2e7d32]" strokeWidth={3} aria-hidden="true" />
          <span className="sr-only">Form {form.number}, returned. </span>
        </span>
      ) : (
        <span className="font-display text-2xl leading-none">
          <span className="sr-only">Form </span>{form.number}<span className="sr-only">. </span>
        </span>
      )}
      <span className="min-w-0">
        <span className="block font-display text-[1.05rem] leading-snug">
          {form.title}
          {form.optional && <span className="font-sans text-xs text-[#6b5d3a]"> · Optional</span>}
        </span>
        <span className="block text-xs text-[#35594a]">
          {fresh ? <><span className="sr-only">Not started. </span>{form.summary}</> : status}
        </span>
        {action && (filled
          ? <span className="mt-2 inline-flex min-h-11 min-w-32 items-center justify-center rounded-lg bg-[#06451d] px-6 text-base font-medium text-white">{action}</span>
          : <span className="mt-1 block text-sm font-semibold underline underline-offset-4">{action}</span>)}
      </span>
      {linked ? <ChevronRight className="size-4" aria-hidden="true" /> : <span />}
    </>
  );
  const layout = `grid min-h-14 grid-cols-[2rem_minmax(0,1fr)_1rem] items-center gap-x-2 px-3 py-2 ${filled ? "bg-[#f6eee2]" : ""}`;
  return linked ? (
    <Link href={`/parent/forms/${row.child_id}/${row.form}`} prefetch={false} className={`${layout} hover:bg-[#f6eee2] focus-visible:!-outline-offset-4`}>{content}</Link>
  ) : (
    <div className={layout}>{content}</div>
  );
}

/** `open` is null when the forms cannot be reached at all. */
export function FormList({ open, rows, add, rename }: { open: boolean | null; rows: ListRow[]; add?: AddChildProps; rename?: RenameChildProps }) {
  const packs = [...new Set(rows.map((row) => row.child_id))].map((childId) => {
    const forms = formKeys.flatMap((key) => rows.filter((row) => row.child_id === childId && row.form === key));
    return { childId, forms, next: open ? nextAction(forms) : null };
  });
  // One filled button on the page: the first child with something to do.
  const first = packs.find((pack) => pack.next)?.childId;
  const due = open ? formsDueLine(site.familyFormsDue, new Date(), requiredLeft(rows), packs.length) : null;
  return (
    <div className="mx-auto max-w-[42rem] max-md:-mt-4">
      <h1 className="!text-[clamp(2rem,4vw,2.6rem)]">Family forms</h1>
      {due && <p className="mt-2 text-balance text-sm font-medium">{due}</p>}
      {open === null ? (
        <p className="mt-5 text-base">Forms are not available right now. Please try again later.</p>
      ) : rows.length === 0 ? (
        open && add ? null : (
          <p className="mt-5 text-base">
            Goldleaf needs to add your child before you can fill in their forms.{" "}
            <Link href="/parent/messages" prefetch={false} className={message}>Send Goldleaf a message</Link>
          </p>
        )
      ) : (
        <>
          {!open && (
            <p className="mt-4 text-base">
              Forms are closed at the moment. You can still view the forms already returned.{" "}
              <Link href="/parent/messages" prefetch={false} className={message}>Questions? Send Goldleaf a message.</Link>
            </p>
          )}
          {packs.map(({ childId, forms, next }) => (
            <section key={childId} id={`pack-${childId}`} tabIndex={-1} aria-label={forms[0].child_name} className="mt-4 overflow-hidden rounded-[14px] border border-[#d8c9ad] bg-white">
              <PackHeader name={forms[0].child_name} returned={returnedCount(forms)} />
              <ul className="divide-y divide-[#e3d7c3]">
                {forms.map((row) => (
                  <li key={row.form}>
                    <FormRow
                      row={row}
                      open={!!open}
                      action={row === next ? (row.draft_updated_at ? "Continue" : "Start") : null}
                      filled={row === next && childId === first}
                    />
                  </li>
                ))}
              </ul>
              {rename && <RenameChild {...rename} childId={childId} name={forms[0].child_name} />}
            </section>
          ))}
        </>
      )}
      {/* One place in the tree for both states, so it can move focus to the new child's forms. */}
      {open && add && (
        <AddChild {...add} first={rows.length === 0} due={formsDueLine(site.familyFormsDue, new Date(), requiredFormCount, 1)} />
      )}
    </div>
  );
}
