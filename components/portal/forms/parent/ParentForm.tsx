"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FocusEvent, type FormEvent } from "react";
import type { Answers } from "../../../../lib/portal/forms/answers";
import { familyForms, hasAgreed, signatureConfirmation, type FormDefinition } from "../../../../lib/portal/forms/definition";
import { AnswerSections, changeHere, Notes } from "./Answers";
import { control, ErrorText, RowsInput, secondary, SimpleInput } from "./Field";
import {
  canChange, createSaveQueue, errorSummary, errorTarget, failureMessages, formatDate, initialValues, needsReload, requiredFormCount, saveNote, visibleFields,
  type AfterSending, type SaveResult, type SaveState, type SignInput, type SignResult,
} from "./logic";
import { PackHeader } from "./PackHeader";

export type ParentFormProps = {
  form: FormDefinition;
  childId: string;
  childName: string;
  after: AfterSending | null;
  draftAnswers: Answers | null;
  draftRevision: string;
  submittedAnswers: Answers | null;
  submittedAt: string | null;
  familySubmittedAt: string | null;
  open: boolean;
  privacyUrl: string | null;
  termsUrl: string | null;
  save: (answers: Answers, expectedRevision: string) => Promise<SaveResult>;
  sign: (input: SignInput) => Promise<SignResult>;
};

const primary =
  "inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-[#06451d] px-5 py-3 text-base font-medium text-white";
const allForms = <Link href="/parent/forms" prefetch={false} className="inline-flex min-h-12 items-center text-base underline underline-offset-4">All forms</Link>;

const quiet = "min-h-11 shrink-0 text-sm font-medium underline underline-offset-4";

function Header({ form, childName, slim = false }: { form: FormDefinition; childName: string; slim?: boolean }) {
  // After the first step, and on short screens from the start, the screen belongs to the fields.
  // The hidden one of the two is out of the accessibility tree, so there is only ever one heading.
  const line = (
    <h1 className={`!font-sans !text-sm !leading-snug !tracking-normal text-[#35594a] [overflow-wrap:anywhere] ${slim ? "" : "hidden [@media(max-height:560px)]:block"}`}>
      Form {form.number} of 6 · {form.title} · {childName}
    </h1>
  );
  if (slim) return line;
  return (
    <>
      {line}
      <header className="rounded-[14px] border-b-4 border-[#c9971c] bg-[#06451d] px-4 py-3 text-white md:p-5 [@media(max-height:560px)]:hidden">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ecd081] [overflow-wrap:anywhere]">
          Form {form.number} of 6<span className="md:hidden"> · {childName}</span>
        </p>
        <h1 className="mt-1 !text-2xl md:!text-[clamp(2rem,4vw,2.6rem)]">{form.title}</h1>
        <p className="mt-1 text-base [overflow-wrap:anywhere] max-md:hidden">For {childName}</p>
      </header>
    </>
  );
}

/** Where to go once a form is sent, so the thank-you is not the end of the road. */
function WhatNext({ after, childId, childName }: { after: AfterSending; childId: string; childName: string }) {
  const href = (key: string) => `/parent/forms/${childId}/${key}`;
  return (
    <div className="space-y-2">
      {after.next ? (
        <>
          <Link href={href(after.next)} prefetch={false} className={`${primary} w-full text-center`}>Next: {familyForms[after.next].title}</Link>
          <p className="text-base">{after.left} {after.left === 1 ? "form" : "forms"} left for {childName}</p>
        </>
      ) : (
        <>
          <p className="text-base">All five forms are returned for {childName}.</p>
          {after.faith && <Link href={href("faith")} prefetch={false} className="inline-flex min-h-12 items-center text-base underline underline-offset-4">Faith Moment is optional. View the form</Link>}
        </>
      )}
    </div>
  );
}

export function ParentForm(props: ParentFormProps) {
  const { form, childName, submittedAt, open } = props;
  const [mode, setMode] = useState<"view" | "edit" | "sent">("view");
  // A first return opens as soon as forms are open, including when this page was kept from before.
  // Once open it stays open, so a refresh cannot swap away a form being typed into.
  if (mode === "view" && submittedAt === null && open) setMode("edit");
  const justSent = mode === "sent";
  const [changing, setChanging] = useState(false);
  const changeable = canChange(form.key, open, submittedAt !== null);

  if (mode === "edit") {
    return <Editor {...props} focusHeading={changing} onSent={() => { setMode("sent"); window.scrollTo(0, 0); }} />;
  }

  const sent = form.signature ? "Signed" : "Sent";
  // After sending, the child's pack takes the form's header, with its line moved on.
  const pack = justSent && open && props.after ? requiredFormCount - props.after.left : null;
  return (
    <div className="mx-auto max-w-[42rem] space-y-5">
      {allForms}
      {pack === null ? (
        <Header form={form} childName={childName} />
      ) : (
        <div className="overflow-hidden rounded-[14px]">
          <PackHeader as="h1" name={childName} returned={pack} from={form.optional ? pack : Math.max(pack - 1, 0)} />
        </div>
      )}
      {justSent ? (
        <p role="status" tabIndex={-1} ref={(node) => node?.focus()} className="rounded-[14px] bg-[#e5eadc] p-5 text-base font-medium">
          {form.title}: {form.signature ? "signed and sent" : "sent"} to Goldleaf. Thank you.
        </p>
      ) : submittedAt ? (
        <p className="rounded-[14px] bg-[#e5eadc] p-5 text-base font-medium">{sent} on {formatDate(submittedAt)}.</p>
      ) : props.familySubmittedAt ? (
        <p className="text-base">Returned by another parent on {formatDate(props.familySubmittedAt)}.</p>
      ) : null}
      {justSent && open && props.after && <WhatNext after={props.after} childId={props.childId} childName={childName} />}
      {!open && !submittedAt && !justSent && <p className="text-base">Forms are closed at the moment, so there is nothing to fill in here.</p>}
      {submittedAt && props.submittedAnswers && (
        <>
          <h2 className="!text-2xl">Your answers</h2>
          <AnswerSections form={form} values={props.submittedAnswers} />
          <Notes form={form} />
          {changeable && (
            <button type="button" className={secondary} onClick={() => { setMode("edit"); setChanging(true); window.scrollTo(0, 0); }}>
              {open && props.draftAnswers ? "Continue your change" : "Make a change"}
            </button>
          )}
        </>
      )}
    </div>
  );
}

function Editor({
  form, childName, draftAnswers, draftRevision, submittedAnswers, submittedAt, familySubmittedAt,
  open, privacyUrl, termsUrl, save, sign, onSent, focusHeading,
}: ParentFormProps & { onSent: () => void; focusHeading: boolean }) {
  const uid = useId();
  const router = useRouter();
  // While closed there are no drafts to save, so a permitted change starts from what was signed.
  const [start] = useState(() => initialValues(form, (open ? draftAnswers : null) ?? submittedAnswers, childName));
  const [values, setValues] = useState(start);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(start));
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState<{ path: string } | null>(focusHeading ? { path: "heading" } : null);
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signError, setSignError] = useState("");
  const [reload, setReload] = useState(false);
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  /** Set by an error link or a Change link, to offer the way straight back. */
  const [returning, setReturning] = useState(false);
  const [signedName, setSignedName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [parentalConfirmed, setParentalConfirmed] = useState(false);

  const latest = useRef(start);
  const [queue] = useState(() => createSaveQueue(start, draftRevision));
  const attempt = useRef<{ content: string; id: string } | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  const last = form.sections.length;
  const dirty = JSON.stringify(values) !== savedJson;
  const parental = signatureConfirmation(form);
  const privacyLink = privacyUrl && <a href={privacyUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center underline underline-offset-4">Privacy notice (opens in a new tab)</a>;

  function persist() {
    // No drafts while closed, and an earlier failed save must not then stop a consent change being signed.
    if (!open) return Promise.resolve(null);
    return queue.flush(() => latest.current, save, (state, json) => {
      setSaveState(state);
      setSavedJson(json);
      if (state.status === "saved") setSavedAt(new Date());
    });
  }

  async function finishLater() {
    setLeaving(true);
    await persist();
    setLeaving(false);
    // Stay unless the server has what is on screen; the bar already says why.
    if (queue.holds(latest.current)) router.push("/parent/forms");
  }

  const persistRef = useRef(persist);
  useEffect(() => {
    persistRef.current = persist;
  });

  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === "hidden") void persistRef.current();
    };
    const onPop = (event: PopStateEvent) => {
      const state: unknown = event.state;
      const next = typeof state === "object" && state && "formStep" in state ? Number(state.formStep) : 0;
      setStep(hasAgreed(form, latest.current) ? Math.min(Math.max(next, 0), last) : 0);
      setFocus({ path: "heading" });
      void persistRef.current();
    };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("popstate", onPop);
      // Leaving by a portal link does not fire beforeunload, so save on the way out.
      void persistRef.current();
    };
  }, [form, last]);

  const shownStep = useRef(0);
  useEffect(() => {
    shownStep.current = step;
  }, [step]);
  // A reload keeps the old step number in history while the form starts again at the first step.
  // Next can also hide and re-show this page with its step kept. Spreading keeps what Next stores there.
  useEffect(() => {
    window.history.replaceState({ ...window.history.state, formStep: shownStep.current }, "");
  }, []);

  // Saves once typing pauses, so a long step is not lost with the tab.
  useEffect(() => {
    if (!dirty) return;
    const pause = setTimeout(() => void persistRef.current(), 2000);
    return () => clearTimeout(pause);
  }, [dirty, values]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (focus) document.getElementById(`${uid}-${focus.path}`)?.focus();
  }, [focus, uid]);

  function change(id: string, value: Answers[string], changedPath = id) {
    latest.current = { ...latest.current, [id]: value };
    setValues(latest.current);
    // Adding or removing a row moves the numbering, so its old messages no longer point anywhere.
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) =>
      changedPath === id ? key !== id && !key.startsWith(`${id}.`) : key !== changedPath && key !== id)));
  }

  function go(next: number, path = "heading") {
    if (next > 0 && !hasAgreed(form, latest.current)) {
      setErrors({ agree: "Tick the box to agree before you carry on." });
      return setFocus({ path: "agree" });
    }
    if (next !== step) {
      window.history.pushState({ formStep: next }, "");
      setStep(next);
      void persist();
    }
    setFocus({ path });
  }

  function back() {
    const state: unknown = window.history.state;
    if (typeof state === "object" && state && "formStep" in state && Number(state.formStep) > 0) window.history.back();
    else go(step - 1);
  }

  // The browser counts a field behind the sticky bar as visible, so keyboard focus would stay hidden there.
  function reveal({ target }: FocusEvent) {
    const top = bar.current?.getBoundingClientRect().top;
    if (top === undefined || bar.current?.contains(target) || !target.matches(":focus-visible")) return;
    if (target.getBoundingClientRect().bottom > top) target.scrollIntoView({ block: "center" });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending || leaving) return;
    if (step < last) return go(step + 1);
    // Enter in a field submits too. Focus moves to the button before the fields are locked.
    (event.nativeEvent as SubmitEvent).submitter?.focus();
    setSending(true);
    setSignError("");
    setReload(false);
    const content = JSON.stringify([latest.current, signedName.trim()]);
    // An unchanged retry must not save first: the first attempt may already have removed the draft.
    const retry = attempt.current?.content === content && !queue.pending();
    const unsaved = await (retry ? queue.settled() : persist());
    // Signing over a save that may have landed would look like another tab's work.
    if (unsaved === "failed" || unsaved === "access") {
      setSending(false);
      setSignError(failureMessages[unsaved]);
      setFocus({ path: "problems" });
      return;
    }
    if (attempt.current?.content !== content) attempt.current = { content, id: crypto.randomUUID() };
    let result: SignResult;
    try {
      result = await sign({ answers: latest.current, expectedRevision: queue.revision(), requestId: attempt.current.id, signedName, confirmed, parentalConfirmed, privacyUrl, termsUrl });
    } catch {
      result = { ok: false, reason: "failed", message: failureMessages.failed };
    }
    setSending(false);
    if (result.ok) {
      queue.finish();
      onSent();
      return;
    }
    if (needsReload(result.reason)) {
      queue.finish();
      setReload(true);
      // Nothing saves from here on, so the bar has to say so on every step.
      setSaveState({ status: "error", reason: result.reason, message: result.message });
    }
    setErrors(result.errors ?? {});
    setSignError(result.message);
    setFocus({ path: "problems" });
  }

  const clearError = (key: string) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([entry]) => entry !== key)));

  const section = step < last ? form.sections[step] : null;
  const problems = Object.entries(errors);
  const action = form.signature ? "Sign and send" : "Send";
  const busy = sending || leaving;
  if (returning && !section) setReturning(false);

  return (
    <form data-editing noValidate onSubmit={submit} onFocus={reveal} className="mx-auto max-w-[42rem] space-y-5">
      {/* Everything above the buttons is locked while sending, so what is shown is what was sent. */}
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        {allForms}
        <Header form={form} childName={childName} slim={step > 0} />
        {!open && (
          <p className="rounded-[14px] border border-[#e3d7c3] bg-[#f6eee2] p-4 text-base">
            {canChange(form.key, open, submittedAt !== null)
              ? "Forms are closed, but you can change this choice. The change is not saved until you sign and send it."
              : "Forms are now closed. Your typing is still on this page."}
          </p>
        )}
        {submittedAt === null && familySubmittedAt && (
          <p className="rounded-[14px] border border-[#e3d7c3] bg-[#f6eee2] p-4 text-base">
            Returned by another parent on {formatDate(familySubmittedAt)}. Their answers stay private. You can fill in your own.
          </p>
        )}
        <div>
          <p className="text-sm font-medium">Step {step + 1} of {last + 1}</p>
          <div aria-hidden="true" className="mt-2 h-1 rounded-full bg-[#e3d7c3]">
            <div className="h-1 rounded-full bg-[#c9971c]" style={{ width: `${((step + 1) / (last + 1)) * 100}%` }} />
          </div>
        </div>
        {step === 0 && form.intro && <p className="text-base">{form.intro}</p>}
        {step === 0 && form.key === "photos" && changeHere}
        <h2 id={`${uid}-heading`} tabIndex={-1} className="scroll-mt-24 !text-2xl">{section?.title ?? "Check and sign"}</h2>
        {section ? (
          <div key={section.id} className="space-y-5">
            {section.intro && <p className="text-base">{section.intro}</p>}
            {section.id === "agreement" && privacyLink}
            {visibleFields(form, step, values).map((field) =>
              field.kind === "rows" ? (
                <RowsInput
                  key={field.id}
                  field={field}
                  value={values[field.id] as Parameters<typeof RowsInput>[0]["value"]}
                  uid={uid}
                  errors={errors}
                  sectionTitle={section.title}
                  onChange={(rows, path) => change(field.id, rows, path)}
                />
              ) : (
                <SimpleInput
                  key={field.id}
                  field={field}
                  path={field.id}
                  value={values[field.id] as Parameters<typeof SimpleInput>[0]["value"]}
                  uid={uid}
                  errors={errors}
                  compact={form.key === "photos"}
                  markOptional={form.key !== "about"}
                  onChange={(value) => change(field.id, value)}
                />
              ))}
          </div>
        ) : (
          <>
            {(signError || problems.length > 0) && (
              <div id={`${uid}-problems`} role="alert" tabIndex={-1} className="scroll-mt-24 rounded-[14px] border-2 border-[#a1231b] bg-white p-5 text-base">
                <p className="font-semibold text-[#a1231b]">{signError || "Check the answers listed below."}</p>
                {reload && <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => window.location.reload()}>Reload</button>}
                {problems.length > 0 && (
                  <ul className="mt-2">
                    {problems.map(([key, message]) => (
                      <li key={key}>
                        <a
                          href={`#${uid}-${key}`}
                          className="inline-block min-h-11 py-2 underline underline-offset-4"
                          onClick={(event) => {
                            event.preventDefault();
                            const target = errorTarget(form, key);
                            setReturning(true);
                            go(target.step, target.path);
                          }}
                        >
                          {errorSummary(form, key, message)}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <p className="text-base">Read through your answers before you send them.</p>
            <AnswerSections form={form} values={values} onChange={(index) => { setReturning(true); go(index); }} />
            <Notes form={form} />
            {(privacyUrl || termsUrl) && (
              <p className="flex flex-wrap gap-x-5 text-base">
                {privacyLink}
                {termsUrl && <a href={termsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center underline underline-offset-4">Terms and conditions (opens in a new tab)</a>}
              </p>
            )}
            {form.signature && (
              <div className="space-y-4 rounded-[14px] border border-[#e3d7c3] bg-[#f6eee2] p-5">
                <div>
                  <label htmlFor={`${uid}-signedName`} className="mb-1 block text-base font-medium">Your full name</label>
                  <p id={`${uid}-signedName-hint`} className="mb-2 text-sm">Typing your name signs this form.</p>
                  <input
                    id={`${uid}-signedName`}
                    className={control}
                    value={signedName}
                    maxLength={120}
                    autoComplete="name"
                    aria-invalid={errors.signedName ? true : undefined}
                    aria-describedby={`${uid}-signedName-hint${errors.signedName ? ` ${uid}-signedName-error` : ""}`}
                    onChange={(event) => { setSignedName(event.target.value); clearError("signedName"); }}
                  />
                  <ErrorText id={`${uid}-signedName-error`} message={errors.signedName} />
                </div>
                <div>
                  <p className="min-h-10 border-b-2 border-[#06451d] pb-1 font-display text-xl sm:text-2xl [overflow-wrap:anywhere]">{signedName.trim()}</p>
                  <p className="mt-1 text-right text-xs sm:text-sm">{formatDate(new Date())}</p>
                </div>
                <SimpleInput
                  field={{ id: "confirmed", kind: "tick", label: form.declaration ? "I have checked my answers and I agree to the declaration." : "I have checked my answers and they are correct." }}
                  path="confirmed"
                  value={confirmed}
                  uid={uid}
                  errors={errors}
                  onChange={(value) => { setConfirmed(value === true); clearError("confirmed"); }}
                />
                {parental && (
                  <SimpleInput
                    field={{ id: "parentalConfirmed", kind: "tick", label: parental }}
                    path="parentalConfirmed"
                    value={parentalConfirmed}
                    uid={uid}
                    errors={errors}
                    onChange={(value) => { setParentalConfirmed(value === true); clearError("parentalConfirmed"); }}
                  />
                )}
              </div>
            )}
          </>
        )}
      </fieldset>
      {/* Not sticky on short screens (zoom, open keyboard), where it would take most of the view. */}
      <div ref={bar} className="sticky bottom-0 z-10 -mx-5 border-t border-[#e3d7c3] bg-[#fef8f3] px-5 pt-1 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:mx-0 md:px-0 [@media(max-height:560px)]:static">
        {saveState.status === "error" && (
          <div role="alert" className="mb-2 text-sm font-medium text-[#a1231b]">
            <p>{saveState.message}</p>
            {needsReload(saveState.reason) ? (
              <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => window.location.reload()}>Reload</button>
            ) : (
              <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => void persist()}>Try again</button>
            )}
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="text-sm text-[#35594a]">
            {saveNote({ saving: saveState.status === "saving", unsaved: dirty || saveState.status === "error", savedAt, open, agreed: hasAgreed(form, values) })}
          </p>
          {open && <button type="button" className={quiet} disabled={busy} onClick={() => void finishLater()}>Save and finish later</button>}
        </div>
        <div className="flex gap-3">
          {returning && section
            ? <button type="button" className={secondary} disabled={busy} onClick={() => go(last)}>Back to check and sign</button>
            : step > 0 && <button type="button" className={secondary} disabled={busy} onClick={back}>Back</button>}
          {/* Distinct keys stop a click on Continue from turning into a click on send. */}
          {section
            ? <button key="continue" type="submit" className={primary}>Continue</button>
            : <button key="send" type="submit" className={`${primary}${sending ? " opacity-60" : ""}`} aria-disabled={sending}>{sending ? "Sending…" : action}</button>}
        </div>
      </div>
    </form>
  );
}
