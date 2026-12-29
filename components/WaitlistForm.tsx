"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { joinWaitlist, type WaitlistState } from "@/app/(public)/enquire/waitlist-actions";
import { products, type ProductId } from "@/content/products";
import { site } from "@/content/site";

const initial: WaitlistState = { status: "idle" };

export function WaitlistForm({ product }: { product: ProductId }) {
  const [state, action, pending] = useActionState(joinWaitlist, initial);
  const id = useId();
  const result = useRef<HTMLDivElement>(null);
  const { name, button } = products[product];

  useEffect(() => {
    if (state.status !== "idle") result.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="rounded-card border-2 border-ink bg-white p-4">
        <p>Thank you. We will email you when there is news about {name}.</p>
      </div>
    );
  }

  const errors = state.status === "error" ? state.errors : {};
  const v = state.status === "error" ? state.values : {};

  return (
    <form action={action} noValidate className="grid max-w-md gap-4 text-left">
      {state.status === "error" && (
        <div ref={result} tabIndex={-1} role="alert" className="rounded-card border-2 border-[#a1231b] bg-white p-4">
          {state.message ? (
            <p>
              Sorry, your request did not send. Please email{" "}
              <a className="font-semibold underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> instead.
            </p>
          ) : (
            <p>Please check the fields marked below.</p>
          )}
        </div>
      )}

      <input type="hidden" name="product" value={product} />

      <div className="field">
        <label htmlFor={`${id}-email`}>Email</label>
        <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} className="input" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-err-email` : undefined} />
        {errors.email && <p id={`${id}-err-email`} className="err">{errors.email}</p>}
      </div>

      {/* Honeypot: hidden from people, filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} className="mt-1 size-5 flex-none accent-ink" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? `${id}-err-consent` : undefined} />
          <span>Email me about {name} when there is news. I can ask you to stop at any time.</span>
        </label>
        <Link href="/privacy" className="link-u ml-8 min-h-11 content-center">Privacy notice</Link>
        {errors.consent && <p id={`${id}-err-consent`} className="err">{errors.consent}</p>}
      </div>

      <div>
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
          {pending ? "Sending..." : button}
        </button>
      </div>
    </form>
  );
}
