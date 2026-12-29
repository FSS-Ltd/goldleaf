import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CtaBand } from "@/components/CtaBand";
import { LivePricing, Pricing } from "@/components/FoundingContent";
import { JsonLd } from "@/components/JsonLd";
import { PrimaryPricingTable } from "@/components/PrimaryPricingTable";
import { howFeesWork } from "@/content/faq";
import { sessionTimeLabel, site } from "@/content/site";
import { gbp } from "@/lib/pricing";
import { breadcrumbSchema } from "@/lib/schema-org";

const title = "Tutoring for ages 2 to 11";
const description = "Compare Early Years tutoring for ages 2 to 4 and one to one Primary tutoring for ages 5 to 11 in Ashford, Kent, with prices and how fees work.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tutoring" },
  openGraph: { title, description, url: "/tutoring", images: ["/opengraph-image.png"] },
};

const compare: [fact: string, early: string, primary: string][] = [
  ["Format", `Small groups of up to ${site.maxGroupSize}, ages 2 to 4 only, or one to one`, "One to one only"],
  ["Session length", `${Math.floor(site.sessionMinutes / 60)} hour ${site.sessionMinutes % 60} minutes, ${sessionTimeLabel}`, "1 hour"],
  ["How often", "1 to 5 days a week", `1 to 4 a week, ${site.primary.recommendedSessions} recommended`],
  ["Standard price", `${gbp(site.standardSessionFee)} a session`, `${gbp(site.primary.hourlyFee)} an hour`],
  ["Where", "Church room, or one to one at home", "To be confirmed"],
  ["Starts", site.earlyYearsStartLabel, "To be confirmed"],
];

export default function Tutoring() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Tutoring", path: "/tutoring" }])} />

      <section className="section">
        <div className="wrap">
          <h1 className="max-w-4xl">Tutoring for ages 2&nbsp;to&nbsp;11 in Ashford, Kent</h1>
          <table className="mt-10 w-full table-fixed border-collapse text-left text-[0.95rem] md:text-base">
            <caption className="sr-only">Early Years and Primary tutoring compared</caption>
            <thead>
              <tr className="border-b-2 border-gold align-bottom">
                <th scope="col" className="w-[28%] py-3 pr-2"><span className="sr-only">Detail</span></th>
                <th scope="col" className="py-3 pr-2"><Link href="/tutoring/early-years" className="link-u font-semibold">Early Years, ages 2 to 4</Link></th>
                <th scope="col" className="py-3"><Link href="/tutoring/primary" className="link-u font-semibold">Primary, ages 5 to 11</Link></th>
              </tr>
            </thead>
            <tbody>
              {compare.map(([fact, early, primary]) => (
                <tr key={fact} className="border-b border-line align-top [overflow-wrap:anywhere]">
                  <th scope="row" className="py-4 pr-2 font-medium text-gold-ink">{fact}</th>
                  <td className="py-4 pr-2">{early}</td>
                  <td className="py-4">{primary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="pricing" className="section section-deep" aria-labelledby="early-title">
        <div className="wrap-4xl">
          <h2 id="early-title">Early Years, ages 2 to 4</h2>
          <Suspense fallback={<Pricing availability={null} />}><LivePricing /></Suspense>
        </div>
      </section>

      <section className="section" aria-labelledby="primary-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-14">
          <h2 id="primary-title">Primary, ages 5 to 11</h2>
          <PrimaryPricingTable />
        </div>
      </section>

      <section className="section on-ink bg-ink text-paper" aria-labelledby="fees-title">
        <div className="wrap">
          <h2 id="fees-title" className="!text-[1.5rem] text-gold-light">How fees work</h2>
          <p className="mt-5 max-w-3xl font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug">{howFeesWork}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="faith-title">
        <div className="wrap-3xl border-l-4 border-gold pl-5">
          <h2 id="faith-title" className="!text-[1.75rem]">Faith package, an optional extra</h2>
          <p className="prose-x mt-4 text-ink-soft">
            Prayers, Bible stories and worship songs to use at home. Tutoring sessions stay faith-neutral by default. Ask
            for the price when you enquire.
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
