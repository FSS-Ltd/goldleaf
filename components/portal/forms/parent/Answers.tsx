import { displayAnswer, type Answers } from "../../../../lib/portal/forms/answers";
import type { FormDefinition, FormField } from "../../../../lib/portal/forms/definition";
import { isBlankRow, visibleFields } from "./logic";

function shown(field: FormField, value: Answers[string] | undefined) {
  if (field.kind === "tick") return value === true ? "Yes" : "No";
  if (field.kind === "rows" && Array.isArray(value)) {
    return displayAnswer(field, value.filter((row) => typeof row === "object" && !isBlankRow(row)));
  }
  return displayAnswer(field, value);
}

export function AnswerSections({
  form, values, onChange,
}: {
  form: FormDefinition;
  values: Answers;
  onChange?: (step: number) => void;
}) {
  return form.sections.map((section, index) => (
    <section key={section.id} className="rounded-[14px] border border-[#e3d7c3] bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="!text-xl">{section.title}</h3>
        {onChange && (
          <button type="button" onClick={() => onChange(index)} className="-my-2 min-h-12 shrink-0 px-2 text-base font-semibold underline underline-offset-4">
            Change<span className="sr-only"> {section.title}</span>
          </button>
        )}
      </div>
      <dl className="mt-3 space-y-3 [overflow-wrap:anywhere]">
        {visibleFields(form, index, values).map((field) => (
          <div key={field.id}>
            <dt className="text-sm text-[#35594a]">{field.label}</dt>
            <dd className="whitespace-pre-line text-base">{shown(field, values[field.id])}</dd>
          </div>
        ))}
      </dl>
    </section>
  ));
}

/** Goldleaf's wording asks for changes in writing, so say that this page works too. */
export const changeHere = <p className="text-base">You can also change your answers here at any time.</p>;

export function Notes({ form }: { form: FormDefinition }) {
  if (!form.notes && !form.declaration) return null;
  return (
    <div className="space-y-4 text-base">
      {form.notes && (
        <div>
          {form.notesTitle && <h3 className="!text-xl">{form.notesTitle}</h3>}
          {form.notes.map((note) => <p key={note} className="mt-2">{note}</p>)}
          {form.key === "faith" && <div className="mt-2">{changeHere}</div>}
        </div>
      )}
      {form.declaration && (
        <div className="rounded-[14px] border border-[#06451d] bg-white p-5">
          <h3 className="!text-xl">Declaration</h3>
          <p className="mt-2">{form.declaration}</p>
        </div>
      )}
    </div>
  );
}
