import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { Eyebrow } from "@/components/Eyebrow";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SeedlingScene } from "@/components/seedling/SeedlingScene";
import { StageGlyph, Vine } from "@/components/StagePath";
import { earlyYearsFaqs, primaryFaqs } from "@/content/faq";
import { products } from "@/content/products";
import { site } from "@/content/site";
import { faqSchema, organisationSchema } from "@/lib/schema-org";

const title = "Goldleaf Learning | Tutoring for ages 2 to 11 in Ashford, Kent";
const description = "Goldleaf Learning offers tutoring for ages 2 to 11 in Ashford, Kent, and is creating resources for families who teach at home, wherever they live.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", images: ["/opengraph-image.png"] },
  twitter: { card: "summary_large_image", description },
};

const heroLetters = ["s", "a", "t", "p", "i", "n", "m", "d"];

type Route = { name: string; glyph: number; status: string; text: ReactNode; links: { href: string; label: string }[] };

// The glyph shows how far each route has grown: in full leaf when open, a seed when still to come.
const routes: Route[] = [
  {
    name: "Tutoring",
    glyph: 4,
    status: `Open for ages 2 to 4 from ${site.earlyYearsStartLabel}`,
    text: "Play-based early learning for ages 2 to 4, and one to one tutoring for ages 5 to 11.",
    links: [
      { href: "/tutoring/early-years", label: "Early Years, ages 2 to 4" },
      { href: "/tutoring/primary", label: "Primary, ages 5 to 11" },
    ],
  },
  {
    name: "Home Education",
    glyph: 2,
    status: products.explorers.status,
    text: "Goldleaf Explorers, our monthly enrichment packs, coming January 2027.",
    links: [
      { href: `${products.explorers.href}#waiting-list`, label: products.explorers.button },
      { href: products.curriculum.href, label: products.curriculum.name },
    ],
  },
  {
    name: "Books",
    glyph: 0,
    status: products.readers.status,
    text: "Phonics readers that build reading step by step. Coming soon.",
    links: [{ href: products.readers.href, label: products.readers.name }],
  },
];

const faqGroups = [
  { title: "Early Years, ages 2 to 4", items: earlyYearsFaqs },
  { title: "Primary, ages 5 to 11", items: primaryFaqs },
];

export default function Home() {
  return (
    <>
      <JsonLd data={[...organisationSchema(), faqSchema()]} />

      <section className="section overflow-x-clip pb-12 md:pb-20">
        <div className="wrap grid items-center gap-6 md:grid-cols-[1.2fr_0.8fr] md:gap-14">
          <div>
            <Eyebrow left>Goldleaf Learning</Eyebrow>
            <h1 className="mt-4 !text-[clamp(2.25rem,5.4vw,4.25rem)]">Helping children love learning, from first sounds to confident learners</h1>
            <p className="prose-x mt-6 text-ink-soft">{description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/enquire">Make an enquiry</ButtonLink>
              <ButtonLink href="/tutoring" variant="ghost">See our tutoring</ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-60 md:max-w-none">
            <SeedlingScene
              letters={heroLetters}
              label="A golden seedling growing in a terracotta pot, surrounded by floating letter tiles for the first sounds s, a, t, p, i, n, m and d"
              scrollGrowth
              className="aspect-square w-full"
              poster={
                <Image
                  src="/brand/goldleaf-hero-mark.webp"
                  alt=""
                  width={660}
                  height={528}
                  sizes="(min-width: 768px) 40vw, 24rem"
                  className="absolute inset-[8%] h-[84%] w-[84%] object-contain"
                />
              }
            />
          </div>
        </div>
      </section>

      <section className="section section-deep" aria-labelledby="routes-title">
        <div className="wrap">
          <h2 id="routes-title">Find your route</h2>
          <p className="mt-4 text-ink-soft">Tutoring opens first. Home Education and Books are still growing.</p>
          <div className="mt-12">
            <ul className="grid gap-14 md:gap-20">
              {routes.map((r, i) => (
                <li key={r.name} className="group relative grid grid-cols-[3rem_1fr] gap-4 md:grid-cols-[5rem_1fr] md:gap-10">
                  {i < routes.length - 1 && <Vine className="h-[calc(100%+3.5rem)] w-12 md:h-[calc(100%+5rem)] md:w-20" />}
                  <div className="relative z-10">
                    <div className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-focus-within:scale-125 motion-safe:group-hover:scale-125 md:[&>svg]:size-20">
                      <StageGlyph id={r.glyph} />
                    </div>
                  </div>
                  <div className="grid content-start gap-4 border-t-2 border-gold/60 pt-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
                    <div>
                      <h3 className="!text-[clamp(2rem,5vw,4rem)]">{r.name}</h3>
                      <p className="mt-2 font-semibold text-gold-ink">{r.status}</p>
                    </div>
                    <div>
                      <p className="prose-x">{r.text}</p>
                      <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-1">
                        {r.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} className="link-u font-semibold">{l.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section on-ink bg-ink text-paper" aria-labelledby="tutor-title">
        <div className="wrap grid gap-6 md:grid-cols-[0.45fr_1.55fr] md:gap-14">
          <h2 id="tutor-title" className="!text-[clamp(1.75rem,3vw,2.25rem)] text-gold-light">Meet {site.tutor.firstName}</h2>
          <div>
            <p className="font-display text-[clamp(1.5rem,3.2vw,2.6rem)] leading-snug">{site.tutor.bio}</p>
            <p className="mt-6">
              <Link href="/about" className="link-u font-semibold hover:!text-gold-light">More about Goldleaf</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="free-title">
        <div className="wrap flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="free-title">Free resources</h2>
            <p className="prose-x mt-4 text-ink-soft">Learning tips and home education encouragement.</p>
            <p className="mt-2"><Link href="/free-resources" className="link-u font-semibold">See free resources</Link></p>
          </div>
          <a href={site.instagram.url} className="btn btn-ghost">Instagram {site.instagram.handle}</a>
        </div>
      </section>

      <section id="faq" className="section section-deep" aria-labelledby="faq-title">
        <div className="wrap">
          <h2 id="faq-title">Questions parents ask</h2>
          {faqGroups.map((g) => (
            <div key={g.title} className="mt-10 grid content-start gap-4 md:mt-14 md:grid-cols-[0.6fr_1.4fr] md:gap-14">
              <h3 className="md:sticky md:top-28 md:self-start">{g.title}</h3>
              <Faq items={g.items} />
            </div>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
