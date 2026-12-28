import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <section className="section">
      <div className="wrap-3xl">
        <h1 className="!text-[clamp(2.2rem,5vw,3.5rem)]">{title}</h1>
        <p className="mt-3 text-ink-soft">Last updated {updated}</p>
        <div className="mt-8 grid gap-8 [&_h2]:!text-2xl [&_p]:max-w-[65ch] [&_ul]:grid [&_ul]:max-w-[65ch] [&_ul]:list-disc [&_ul]:gap-1 [&_ul]:pl-6">
          {children}
        </div>
      </div>
    </section>
  );
}
