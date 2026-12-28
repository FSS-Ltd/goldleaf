import Link from "next/link";
import { familyForms, formKeys, type FormKey } from "../../../../lib/portal/forms/definition";
import { formStatus, requiredFormCount, returnedCount } from "./logic";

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
          {children.map((childId) => {
            const forms = rows.filter((row) => row.child_id === childId);
            return (
              <section key={childId} className="mt-8">
                <h2 className="!text-2xl [overflow-wrap:anywhere]">{forms[0].child_name}</h2>
                <p className="mt-1 text-base">{returnedCount(forms)} of {requiredFormCount} returned</p>
                <ul className="mt-4 space-y-3">
                  {formKeys.map((key) => {
                    const row = forms.find((item) => item.form === key);
                    if (!row) return null;
                    const form = familyForms[key];
                    const content = (
                      <>
                        <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#6b5d3a]">Form {form.number} of 6{form.optional ? " · Optional" : ""}</span>
                        <span className="mt-1 block font-display text-xl leading-tight">{form.title}</span>
                        <span className="mt-1 block text-sm text-[#35594a]">{form.summary}</span>
                        <span className={`mt-3 inline-block rounded-lg px-3 py-1 text-sm font-semibold ${row.family_submitted_at ? "bg-[#e5eadc]" : "bg-[#f6eee2]"}`}>{formStatus(key, row)}</span>
                      </>
                    );
                    const card = "block rounded-[14px] border border-[#e3d7c3] bg-white p-4";
                    return (
                      <li key={key}>
                        {open || row.family_submitted_at ? (
                          <Link href={`/parent/forms/${childId}/${key}`} prefetch={false} className={`${card} hover:border-[#06451d]`}>{content}</Link>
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
