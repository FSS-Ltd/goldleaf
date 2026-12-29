import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { PrimaryPricingTable } from "@/components/PrimaryPricingTable";
import { howFeesWork, primaryFaqs } from "@/content/faq";
import { site } from "@/content/site";
import { gbp } from "@/lib/pricing";
import { breadcrumbSchema } from "@/lib/schema-org";

const title = "Primary tutoring, ages 5 to 11";
const description = `One to one tutoring for children aged 5 to 11 from Goldleaf in Ashford, Kent. 1 hour sessions at ${gbp(site.primary.hourlyFee)} an hour.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tutoring/primary" },
  openGraph: { title, description, url: "/tutoring/primary", images: ["/opengraph-image.png"] },
};

const facts = [
  ["Format", "One to one only. There are no small groups at the moment."],
  ["Each session", "1 hour"],
  ["Recommended", `${site.primary.recommendedSessions} sessions a week`],
  ["Price", `${gbp(site.primary.hourlyFee)} an hour, with no founding or early prices`],
  ["Start date", "To be confirmed"],
];

export default function Primary() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Tutoring", path: "/tutoring" }, { name: "Primary", path: "/tutoring/primary" }])} />

      <section className="section">
        <div className="wrap grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <div>
            <h1>Primary tutoring for ages 5 to 11</h1>
            <p className="prose-x mt-6 text-ink-soft">
              One to one tutoring for children aged 5 to 11, planned around your child. Every session gives them a
              tutor&rsquo;s full attention, so we can find the gaps, build confidence and move at the right pace.
            </p>
            <div className="mt-8"><ButtonLink href="/enquire">Make an enquiry</ButtonLink></div>
          </div>
          <dl className="self-center border-t-2 border-gold">
            {facts.map(([term, detail]) => (
              <div key={term} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-4">
                <dt className="font-medium text-gold-ink">{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="pricing" className="section section-deep" aria-labelledby="pricing-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-14">
          <h2 id="pricing-title">Prices per child, ages 5 to 11</h2>
          <PrimaryPricingTable />
        </div>
      </section>

      <section className="section on-ink bg-ink text-paper" aria-labelledby="fees-title">
        <div className="wrap">
          <h2 id="fees-title" className="!text-[1.5rem] text-gold-light">How fees work</h2>
          <p className="mt-5 max-w-3xl font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug">{howFeesWork}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.6fr_1.4fr] md:gap-14">
          <h2 id="faq-title">Primary questions</h2>
          <Faq items={primaryFaqs} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
