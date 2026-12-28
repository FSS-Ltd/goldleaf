"use client";

import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { ageFrom, isVisible, type Row, type SimpleValue } from "../../../../lib/portal/forms/answers";
import type { RowsField, SimpleField } from "../../../../lib/portal/forms/definition";
import { displayRows } from "./logic";

export const control =
  "block w-full min-h-12 rounded-lg border border-[#8a7a5c] bg-white px-3 py-3 text-base text-[#06451d] sm:px-4 aria-[invalid=true]:border-[#a1231b]";
export const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-lg border border-[#06451d] bg-white px-5 py-3 text-base font-medium";
const option =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-[#8a7a5c] bg-white px-4 py-3 text-base has-checked:border-[#06451d] has-checked:bg-[#e5eadc]";
const box = "size-5 shrink-0 accent-[#06451d]";

// Matches the server's limits, so a draft is never refused for length.
const maxLength = { text: 200, longtext: 2000, tel: 40, email: 254 } as const;

export function ErrorText({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="mt-1 text-sm font-medium text-[#a1231b]">{message}</p> : null;
}

/** A long name or email runs off a phone's input, so the whole value is repeated beneath. An input keeps autofill. */
function TextInput(props: InputHTMLAttributes<HTMLInputElement> & { value: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [clipped, setClipped] = useState(false);
  useEffect(() => {
    const element = input.current;
    if (!element) return;
    // Reports once on observing, so each new value and each resize is measured.
    const observer = new ResizeObserver(() => setClipped(element.scrollWidth > element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, [props.value]);
  return (
    <>
      <input ref={input} {...props} />
      {clipped && <p aria-hidden="true" className="mt-1 text-sm [overflow-wrap:anywhere]">{props.value}</p>}
    </>
  );
}

type Shared = { uid: string; errors: Record<string, string> };

export function SimpleInput({
  field, path, value, onChange, uid, errors, compact = false, markOptional = false,
}: Shared & {
  field: SimpleField;
  path: string;
  value: SimpleValue | undefined;
  onChange: (value: SimpleValue) => void;
  compact?: boolean;
  markOptional?: boolean;
}) {
  const id = `${uid}-${path}`;
  const error = errors[path];
  const hintId = field.hint ? `${id}-hint` : undefined;
  const describedBy = [hintId, error ? `${id}-error` : undefined].filter(Boolean).join(" ") || undefined;
  const hint = field.hint ? <p id={hintId} className="mb-2 text-sm text-[#35594a]">{field.hint}</p> : null;
  const invalid = error ? true : undefined;

  if (field.kind === "tick") {
    return (
      <div>
        <label className={option}>
          <input id={id} type="checkbox" className={box} checked={value === true} aria-invalid={invalid} aria-describedby={describedBy} onChange={(event) => onChange(event.target.checked)} />
          {field.label}
        </label>
        {hint}
        <ErrorText id={`${id}-error`} message={error} />
      </div>
    );
  }

  if (field.kind === "yesno" || field.kind === "choice" || field.kind === "choices") {
    const multiple = field.kind === "choices";
    const items: [string, string | boolean][] =
      field.kind === "yesno"
        ? [["Yes", true], ["No", false], ...(field.other ? [[field.other, field.other] as [string, string]] : [])]
        : field.options.map((item) => [item, item]);
    const chosen = Array.isArray(value) ? value : [];
    return (
      <fieldset aria-describedby={describedBy} className={compact ? "border-b border-[#e3d7c3] pb-4" : undefined}>
        <legend className="mb-2 text-base font-medium">{field.label}</legend>
        {hint}
        <div className={field.kind === "yesno" ? "grid grid-cols-2 gap-2 sm:max-w-sm" : "grid gap-2"}>
          {items.map(([label, item], index) => (
            <label key={label} className={`${option} ${index === 2 && field.kind === "yesno" ? "col-span-2" : ""}`}>
              <input
                id={index === 0 ? id : undefined}
                type={multiple ? "checkbox" : "radio"}
                name={id}
                className={box}
                aria-invalid={invalid}
                checked={multiple ? chosen.includes(String(item)) : value === item}
                onChange={(event) =>
                  onChange(multiple
                    ? field.options.filter((entry) => entry === item ? event.target.checked : chosen.includes(entry))
                    : item)
                }
              />
              {label}
            </label>
          ))}
        </div>
        <ErrorText id={`${id}-error`} message={error} />
      </fieldset>
    );
  }

  const text = typeof value === "string" ? value : "";
  const shared = {
    id,
    value: text,
    autoComplete: field.autoComplete ?? "off",
    "aria-invalid": invalid,
    "aria-describedby": describedBy,
    "aria-required": field.required || undefined,
  };
  const age = field.kind === "date" && field.birthDate && /^(19|20)\d\d-\d\d-\d\d$/.test(text) ? ageFrom(text, new Date()) : null;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-base font-medium">
        {field.label}
        {markOptional && !field.required && !field.label.includes("(optional)") && <span className="font-normal text-[#35594a]"> (optional)</span>}
      </label>
      {hint}
      {field.kind === "longtext" ? (
        <textarea {...shared} maxLength={maxLength.longtext} rows={3} className={`${control} min-h-24 [field-sizing:content]`} onChange={(event) => onChange(event.target.value)} />
      ) : field.kind === "date" ? (
        <input {...shared} type="date" max="9999-12-31" className={`${control} appearance-none`} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <TextInput {...shared} type={field.kind} maxLength={maxLength[field.kind]} className={control} onChange={(event) => onChange(event.target.value)} />
      )}
      {age !== null && age >= 0 && <p className="mt-1 text-sm" aria-live="polite">Age {age}</p>}
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

export function RowsInput({
  field, value, onChange, uid, errors, sectionTitle,
}: Shared & { sectionTitle: string; field: RowsField; value: Row[] | undefined; onChange: (rows: Row[], changedPath: string) => void }) {
  const rows = displayRows(field, value);
  const id = `${uid}-${field.id}`;
  const [focus, setFocus] = useState<number | null>(null);
  const capital = field.rowLabel[0].toUpperCase() + field.rowLabel.slice(1);
  return (
    <div id={id} tabIndex={-1} role="group" aria-labelledby={`${id}-label`} aria-describedby={errors[field.id] ? `${id}-error` : undefined} className="scroll-mb-48 space-y-4">
      <div>
        <p id={`${id}-label`} className={field.label === sectionTitle ? "sr-only" : "text-base font-medium"}>{field.label}</p>
        {field.hint && <p className="text-sm text-[#35594a]">{field.hint}</p>}
        <ErrorText id={`${id}-error`} message={errors[field.id]} />
      </div>
      {rows.map((row, index) => (
        <fieldset key={index} className="rounded-[14px] border border-[#e3d7c3] bg-[#f6eee2] p-4">
          {/* Focus lands on the group, so a phone keyboard does not open over the new row. */}
          <legend
            tabIndex={-1}
            ref={focus === index ? (node) => { if (node) { node.focus(); setFocus(null); } } : undefined}
            className="scroll-mb-48 px-1 font-display text-lg"
          >
            {capital} {index + 1}
          </legend>
          <div className="space-y-4">
            {field.columns.filter((column) => isVisible(column, row)).map((column) => {
              const path = `${field.id}.${index}.${column.id}`;
              return (
                <SimpleInput
                  key={column.id}
                  field={column}
                  path={path}
                  value={row[column.id]}
                  uid={uid}
                  errors={errors}
                  markOptional
                  onChange={(next) => onChange(rows.map((item, at) => at === index ? { ...item, [column.id]: next } : item), path)}
                />
              );
            })}
            {rows.length > field.min && (
              <button
                type="button"
                className={secondary}
                onClick={() => {
                  onChange(rows.filter((_, at) => at !== index), field.id);
                  setFocus(Math.max(0, index - 1));
                }}
              >
                Remove {field.rowLabel} {index + 1}
              </button>
            )}
          </div>
        </fieldset>
      ))}
      {rows.length < field.max && (
        <button
          type="button"
          className={secondary}
          onClick={() => {
            onChange([...rows, {}], field.id);
            setFocus(rows.length);
          }}
        >
          Add another {field.rowLabel}
        </button>
      )}
    </div>
  );
}
