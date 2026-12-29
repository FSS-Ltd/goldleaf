import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/content/site";
import { unitA } from "@/content/units";
import { breadcrumbSchema } from "@/lib/schema-org";

const title = "Free resources";
const description = `Learning tips and home education encouragement from Goldleaf on Instagram, ${site.instagram.handle}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/free-resources" },
  openGraph: { title, description, url: "/free-resources", images: ["/opengraph-image.png"] },
};

const pages = [
  { href: "/how-we-teach", label: "How we teach", text: "The sounds and tricky words, stage by stage." },
  { href: "/tutoring/early-years", label: "Early Years", text: "What a session looks like for ages 2 to 4." },
  { href: "/home-education/explorers", label: "Goldleaf Explorers", text: "The year of places, month by month." },
];

export default function FreeResources() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: title, path: "/free-resources" }])} />

      <section className="section">
        <div className="wrap">
          <h1 className="max-w-4xl">Learning tips and home education encouragement</h1>
          <p className="prose-x mt-6 text-ink-soft">We share them free on Instagram.</p>
          <p className="mt-8">
            <a href={site.instagram.url} className="btn btn-primary">Follow {site.instagram.handle}</a>
          </p>
        </div>
      </section>

      <section className="section section-deep" aria-labelledby="share-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-14">
          <div className="md:sticky md:top-28 md:self-start">
            <h2 id="share-title">A book and a rhyme to share each week</h2>
            <p className="prose-x mt-4 text-ink-soft">
              These are from {unitA.name}, the first unit in our Early Years sessions. Try them at home at your own pace.
            </p>
          </div>
          <ol className="border-b border-line">
            {unitA.weeks.slice(0, 5).map((w, i) => (
              <li key={w.id} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-5">
                <span aria-hidden="true" className="font-display text-4xl leading-none text-clay">{i + 1}</span>
                <div>
                  <p className="font-display text-[1.4rem] leading-tight">{w.book}</p>
                  <p className="mt-1 text-ink-soft">Rhyme: {w.rhyme}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="read-title">
        <div className="wrap">
          <h2 id="read-title">Useful pages here</h2>
          <ul className="mt-8 border-b border-line">
            {pages.map((p) => (
              <li key={p.href} className="border-t border-line">
                <Link href={p.href} className="group flex items-center justify-between gap-6 py-5">
                  <span>
                    <span className="block font-display text-2xl underline decoration-gold decoration-2 underline-offset-[6px]">{p.label}</span>
                    <span className="mt-1 block text-ink-soft">{p.text}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="size-6 flex-none text-clay motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-2 motion-safe:group-focus-visible:translate-x-2" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
