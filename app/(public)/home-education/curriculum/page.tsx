import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { StagePath } from "@/components/StagePath";
import { WaitlistBlock } from "@/components/WaitlistBlock";
import { products } from "@/content/products";
import { breadcrumbSchema } from "@/lib/schema-org";

const { name, status, href, button, summary } = products.curriculum;

export const metadata: Metadata = {
  title: name,
  description: summary,
  alternates: { canonical: href },
  openGraph: { title: name, description: summary, url: href, images: ["/opengraph-image.png"] },
};

export default function Curriculum() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name, path: href }])} />

      <section className="section">
        <div className="wrap grid items-start gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <div>
            <Eyebrow left>{status}</Eyebrow>
            <h1 className="mt-4">{name}</h1>
            <p className="prose-x mt-6 text-ink-soft">
              A home learning programme with separate levels for ages 2, 3 and 4. It follows the same phonics order as
              tutoring and the Readers.
            </p>
          </div>
          <WaitlistBlock product="curriculum" title={button} />
        </div>
      </section>

      <section className="section section-deep" aria-labelledby="order-title">
        <div className="wrap-4xl">
          <h2 id="order-title" className="mb-10">The phonics order it follows</h2>
          <StagePath />
        </div>
      </section>
    </>
  );
}
