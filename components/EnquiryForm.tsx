"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { sendEnquiry, type EnquiryState } from "@/app/(public)/enquire/actions";
import { site } from "@/content/site";
import { EARLY_AGES, PRIMARY_AGES } from "@/lib/enquiry-schema";

const initial: EnquiryState = { status: "idle" };

type ChoiceProps = { name: string; value: string; label: string; checked: boolean; error?: string; stage?: "early" | "primary" };

function Choice({ name, value, label, checked, error, stage }: ChoiceProps) {
  return (
    <label className="inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border-2 border-ink-soft bg-white px-5 font-medium has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-clay">
      <input type="radio" name={name} value={value} data-stage={stage} defaultChecked={checked} aria-describedby={error ? `err-${name}` : undefined} className="sr-only" />
      {label}
    </label>
  );
}

function Choices({ name, legend, options, value, error }: { name: string; legend: string; options: [string, string][]; value?: string; error?: string }) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map(([v, label]) => (
          <Choice key={v} name={name} value={v} label={label} checked={value === v} error={error} />
        ))}
      </div>
      {error && <p id={`err-${name}`} className="err">{error}</p>}
    </fieldset>
  );
}

const numbers = (n: number): [string, string][] => Array.from({ length: n }, (_, i) => [String(i + 1), String(i + 1)]);

const ageGroups = [
  { stage: "early", title: "Early Years", ages: EARLY_AGES },
  { stage: "primary", title: "Primary", ages: PRIMARY_AGES },
] as const;

export function EnquiryForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial);
  const errors = state.status === "error" ? state.errors : {};
  const v = state.status === "error" ? state.values : {};
  const err = (k: keyof typeof errors) => errors[k];
  const summary = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "error") summary.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-card border-2 border-ink bg-paper-deep p-8">
        <h2 className="!text-3xl">Thank you</h2>
        <p className="mt-3">{site.tutor.firstName} will reply within 2 working days.</p>
        {state.earlyYears && (
          <p className="mt-3 text-ink-soft">
            Meanwhile, see <Link href="/how-we-teach" className="link-u">how a session works</Link>.
          </p>
        )}
      </div>
    );
  }

  return (
    <form action={action} noValidate className="group grid gap-6">
      {state.status === "error" && (state.message || Object.keys(errors).length > 0) && (
        <div ref={summary} tabIndex={-1} role="alert" className="rounded-card border-2 border-[#a1231b] bg-white p-4">
          {state.message ? (
            <p>
              Sorry, your enquiry did not send.{" "}
              {site.contactEmail ? (
                <>
                  Please email <a className="font-semibold underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> instead.
                </>
              ) : (
                "Please try again in a few minutes."
              )}
            </p>
          ) : (
            <p>Please check the fields marked below.</p>
          )}
        </div>
      )}

      <div className="field">
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" autoComplete="name" defaultValue={v.name} className="input" aria-invalid={!!err("name")} aria-describedby={err("name") ? "err-name" : undefined} />
        {err("name") && <p id="err-name" className="err">{err("name")}</p>}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} className="input" aria-invalid={!!err("email")} aria-describedby={err("email") ? "err-email" : undefined} />
          {err("email") && <p id="err-email" className="err">{err("email")}</p>}
        </div>
        <div className="field">
          <label htmlFor="phone">Phone <span className="font-normal text-ink-soft">(optional)</span></label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone} className="input" />
        </div>
      </div>

      <fieldset className="field">
        <legend>Your child&rsquo;s age</legend>
        <div className="grid gap-4">
          {ageGroups.map((g) => (
            <div key={g.stage} role="group" aria-labelledby={`ages-${g.stage}`}>
              <p id={`ages-${g.stage}`} className="mb-2 text-ink-soft">{g.title}</p>
              <div className="flex flex-wrap gap-3">
                {g.ages.map((a) => (
                  <Choice key={a} name="childAge" value={a} stage={g.stage} label={`${a} years`} checked={v.childAge === a} error={err("childAge")} />
                ))}
              </div>
            </div>
          ))}
        </div>
        {err("childAge") && <p id="err-childAge" className="err">{err("childAge")}</p>}
      </fieldset>

      {/* Shown by CSS once an age is chosen, so it works without JavaScript. */}
      <div className="hidden gap-6 group-has-[[data-stage=early]:checked]:grid">
        <Choices name="days" legend="Days a week you would like" options={numbers(5)} value={v.days} error={err("days")} />
        <Choices name="where" legend="Where would you like sessions" options={[["home", "At our home"], ["church", "At the church"], ["unsure", "Not sure yet"]]} value={v.where} error={err("where")} />
      </div>

      <div className="hidden gap-6 group-has-[[data-stage=primary]:checked]:grid">
        <Choices name="sessions" legend="Sessions a week you would like" options={numbers(4)} value={v.sessions} error={err("sessions")} />
        <div className="field">
          <label htmlFor="subjects">Subjects needed</label>
          <input id="subjects" name="subjects" maxLength={200} placeholder="For example maths and reading" defaultValue={v.subjects} className="input" aria-invalid={!!err("subjects")} aria-describedby={err("subjects") ? "err-subjects" : undefined} />
          {err("subjects") && <p id="err-subjects" className="err">{err("subjects")}</p>}
        </div>
        <Choices name="schooling" legend="Is your child home-educated or at school" options={[["home", "Home-educated"], ["school", "At school"]]} value={v.schooling} error={err("schooling")} />
      </div>

      <div className="field">
        <label htmlFor="area">Your area or postcode district</label>
        <input id="area" name="area" autoComplete="address-level2" placeholder="For example TN23" defaultValue={v.area} className="input" aria-invalid={!!err("area")} aria-describedby={err("area") ? "err-area" : undefined} />
        {err("area") && <p id="err-area" className="err">{err("area")}</p>}
      </div>

      <div className="field">
        <label htmlFor="message">Anything we should know <span className="font-normal text-ink-soft">(optional)</span></label>
        <textarea id="message" name="message" rows={4} defaultValue={v.message} className="input" />
      </div>

      {/* Honeypot: hidden from people, filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="field">
        <div>
        <label className="flex cursor-pointer items-start gap-3 !font-normal">
          <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} className="mt-1 size-5 flex-none accent-ink" aria-invalid={!!err("consent")} aria-describedby={err("consent") ? "err-consent" : undefined} />
          <span>
            I agree to {site.name} using these details to reply to my enquiry.{" "}
            <Link href="/privacy" className="link-u !py-0">Privacy notice</Link>
          </span>
        </label>
        </div>
        {err("consent") && <p id="err-consent" className="err">{err("consent")}</p>}
      </div>

      <div>
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
          {pending ? "Sending..." : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}
