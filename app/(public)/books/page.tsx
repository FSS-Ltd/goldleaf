import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { StageGlyph } from "@/components/StagePath";
import { WaitlistBlock } from "@/components/WaitlistBlock";
import { stages } from "@/content/progression";
import { products } from "@/content/products";
import { breadcrumbSchema } from "@/lib/schema-org";

const { name, status, href, summary } = products.readers;

export const metadata: Metadata = {
  title: name,
  description: `${summary} Christian themes run throughout.`,
  alternates: { canonical: href },
  openGraph: { title: name, description: summary, url: href, images: ["/opengraph-image.png"] },
};

export default function Books() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Books", path: href }])} />

      <section className="section">
        <div className="wrap grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-14">
          <div>
            <Eyebrow left>{status}</Eyebrow>
            <h1 className="mt-4">{name}</h1>
            <p className="prose-x mt-6 text-ink-soft">
              Decodable phonics readers in box sets, following the common UK teaching order.
            </p>
            <p className="prose-x mt-4 text-ink-soft">Interactive little readers for age 2, to share with a parent.</p>
          </div>
          <div>
            <p className="font-semibold text-gold-ink">Reading step by step</p>
            <ol className="mt-3">
              {stages.slice(1).map((stage) => (
                <li key={stage.id} className="grid grid-cols-[3rem_1fr] items-center gap-5 border-t-2 border-gold/60 py-4">
                  <StageGlyph id={stage.id} />
                  <span>
                    <span className="block text-sm text-ink-soft">{stage.name}</span>
                    <span className="block font-display text-[clamp(1.6rem,2.8vw,2.1rem)] leading-tight">{stage.examples}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section section-deep" aria-labelledby="themes-title">
        <div className="wrap grid items-start gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <div>
            <h2 id="themes-title">Christian themes</h2>
            <p className="mt-5 font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug">
              Christian themes run through all of our readers. They are stronger in some books than in others.
            </p>
          </div>
          <WaitlistBlock product="readers" title="Hear when the Readers arrive" />
        </div>
      </section>
    </>
  );
}
