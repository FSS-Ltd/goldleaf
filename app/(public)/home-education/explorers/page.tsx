import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { WaitlistBlock } from "@/components/WaitlistBlock";
import { explorers, products } from "@/content/products";
import { breadcrumbSchema } from "@/lib/schema-org";

const { name, status, href, button, summary } = products.explorers;

export const metadata: Metadata = {
  title: name,
  description: summary,
  alternates: { canonical: href },
  openGraph: { title: name, description: summary, url: href, images: ["/opengraph-image.png"] },
};

export default function Explorers() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name, path: href }])} />

      <section className="section">
        <div className="wrap grid items-start gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <div>
            <Eyebrow left>{status}</Eyebrow>
            <h1 className="mt-4">{name}</h1>
            <p className="prose-x mt-6 text-ink-soft">{explorers.intro}</p>
          </div>
          <WaitlistBlock product="explorers" title={button} />
        </div>
      </section>

      <section className="section section-deep" aria-labelledby="editions-title">
        <div className="wrap">
          <p className="max-w-3xl font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug">
            A 12-month enrichment programme that gives families a plan to follow. It sits alongside any maths and English
            curriculum.
          </p>
          <h2 id="editions-title" className="mt-14">Three editions, same monthly theme</h2>
          <ul className="mt-6 border-b border-line">
            {explorers.editions.map((e) => (
              <li key={e.name} className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line py-5">
                <h3>{e.name}</h3>
                <p className="text-ink-soft">{e.ages}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="pack-title">
        <div className="wrap grid gap-12 md:grid-cols-[0.7fr_1.3fr] md:gap-14">
          <div>
            <h2 id="pack-title" className="!text-[1.75rem]">In every pack</h2>
            <ul className="mt-5 list-disc space-y-2 pl-5 marker:text-clay">
              {explorers.pack.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="!text-[1.75rem]">What it covers</h2>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 font-display text-[clamp(1.75rem,4vw,3rem)] leading-tight">
              {explorers.covers.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="section on-ink bg-ink text-paper" aria-labelledby="year-title">
        <div className="wrap">
          <h2 id="year-title">The year of places</h2>
          {/* Phone: one column, month above place. Desktop: two half years read downwards. */}
          <ol className="mt-10 grid md:mt-14 md:grid-flow-col md:grid-cols-2 md:grid-rows-6 md:gap-x-16">
            {explorers.year.map(({ month, place }) => (
              <li key={month} className="border-t border-paper/25 py-4 md:py-6 lg:grid lg:grid-cols-[6.5rem_1fr] lg:items-baseline lg:gap-4">
                <span className="block text-sm font-semibold text-gold-light">{month}</span>
                <span className="block font-display text-[clamp(2.25rem,10vw,3rem)] leading-[1.05] md:text-[clamp(2.25rem,3.6vw,3rem)]">{place}</span>
              </li>
            ))}
          </ol>
          <p className="mt-10"><a href="#waiting-list" className="btn btn-light">{button}</a></p>
        </div>
      </section>
    </>
  );
}
