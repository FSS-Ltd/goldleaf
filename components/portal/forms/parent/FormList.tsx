import Link from "next/link";
import { familyForms, formKeys, type FormKey } from "../../../../lib/portal/forms/definition";
import { formStatus, nextAction, requiredFormCount, returnedCount } from "./logic";

export type ListRow = {
  child_id: string;
  child_name: string;
  form: FormKey;
  draft_updated_at: string | null;
  own_submitted_at: string | null;
  family_submitted_at: string | null;
};

/** `open` is null when the forms cannot be reached at all. */
export function FormList({ open, rows }: { open: boolean | null; rows: ListRow[] }) {
  const children = [...new Set(rows.map((row) => row.child_id))];
  const next = open ? nextAction(rows) : null;
  return (
    <div className="mx-auto max-w-[42rem]">
      <h1 className="!text-[clamp(2rem,4vw,2.6rem)]">Family forms</h1>
      {open === null ? (
        <p className="mt-5 text-base">Forms are not available right now. Please try again later.</p>
      ) : rows.length === 0 ? (
        <p className="mt-5 text-base">
          Goldleaf needs to add your child before you can fill in their forms.{" "}
          <Link href="/parent/messages" prefetch={false} className="inline-block py-2 font-semibold underline underline-offset-4">Send Goldleaf a message</Link>
        </p>
      ) : (
        <>
          <p className="mt-4 text-base">
            {open
              ? "Fill in each form for each child. You can stop and come back at any time."
              : "Forms are closed at the moment. You can still view the forms already returned."}
          </p>
          {next && (
            <Link href={`/parent/forms/${next.child_id}/${next.form}`} prefetch={false} className="mt-5 flex min-h-12 items-center justify-center rounded-lg bg-[#06451d] px-5 py-3 text-center text-base font-medium text-white [overflow-wrap:anywhere]">
              Continue: {familyForms[next.form].title}{children.length > 1 ? ` for ${next.child_name}` : ""}
            </Link>
          )}
          {children.map((childId) => {
            const forms = rows.filter((row) => row.child_id === childId);
            return (
              <section key={childId} className="mt-8">
                <h2 className="!text-2xl [overflow-wrap:anywhere]">{forms[0].child_name}</h2>
                <p className="mt-1 text-base">{returnedCount(forms)} of {requiredFormCount} returned. Faith Moment is optional.</p>
                <ul className="mt-4 space-y-3">
                  {/* Still to do comes first, each group in form order. */}
                  {formKeys
                    .flatMap((key) => forms.filter((item) => item.form === key))
                    .sort((a, b) => Number(!!a.family_submitted_at) - Number(!!b.family_submitted_at))
                    .map((row) => {
                      const form = familyForms[row.form];
                      const done = !!row.family_submitted_at;
                      const content = done ? (
                        <>
                          <span className="text-base font-medium">{form.title}</span>
                          <span className="text-sm text-[#35594a]">{formStatus(row.form, row)}</span>
                        </>
                      ) : (
                        <>
                          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#6b5d3a]">Form {form.number} of 6{form.optional ? " · Optional" : ""}</span>
                          <span className="mt-1 block font-display text-xl leading-tight">{form.title}</span>
                          <span className="mt-1 block text-sm text-[#35594a]">{form.summary}</span>
                          <span className="mt-3 inline-block rounded-lg bg-[#f6eee2] px-3 py-1 text-sm font-semibold">{formStatus(row.form, row)}</span>
                        </>
                      );
                      const card = done
                        ? "flex min-h-12 flex-wrap items-center justify-between gap-x-4 rounded-lg border border-[#e3d7c3] bg-[#e5eadc] px-4 py-2"
                        : "block rounded-[14px] border border-[#e3d7c3] bg-white p-4";
                      return (
                        <li key={row.form}>
                          {open || done ? (
                            <Link href={`/parent/forms/${childId}/${row.form}`} prefetch={false} className={`${card} hover:border-[#06451d]`}>{content}</Link>
                          ) : (
                            <div className={card}>{content}</div>
                          )}
                        </li>
                      );
                    })}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
