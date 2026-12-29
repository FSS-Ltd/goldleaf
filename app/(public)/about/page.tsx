import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { CtaBand } from "@/components/CtaBand";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { SafeHands } from "@/components/SafeHands";
import { site } from "@/content/site";
import { breadcrumbSchema } from "@/lib/schema-org";

const title = "About Goldleaf";
const description = "Goldleaf is a Christian-run business offering tutoring for ages 2 to 11 in Ashford, Kent, and resources for home-educating families. Meet your tutor.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", images: ["/opengraph-image.png"] },
};

export default function About() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "About", path: "/about" }])} />

      <section className="section">
        <div className="wrap">
          <Eyebrow left>About</Eyebrow>
          <h1 className="mt-4 max-w-4xl">Meet {site.tutor.firstName}, your Goldleaf tutor</h1>
          <p className="mt-8 max-w-4xl font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug">{site.tutor.bio}</p>
          <p className="prose-x mt-6 text-ink-soft">
            Goldleaf offers tutoring for ages 2 to 11 and is creating resources for home-educating families. Follow{" "}
            <a href={site.instagram.url} className="link-u">{site.instagram.handle} on Instagram</a>.
          </p>
        </div>
      </section>

      <section className="section section-deep" aria-labelledby="why-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-14">
          <h2 id="why-title">Why Goldleaf</h2>
          <div className="prose-x grid gap-4">
            <p>
              Goldleaf Learning has one idea at its centre: children read best when every adult around them teaches the
              same sounds in the same order. Tutoring, books and a home curriculum all follow one phonics path, so
              nothing your child learns has to be unlearned.
            </p>
            <p>
              Tutoring is the first part to open. Decodable phonics readers, a home learning programme for ages 2, 3 and
              4 and Goldleaf Explorers, our monthly enrichment packs, are on the way.
            </p>
            <p>
              Goldleaf is a Christian-run business. Sessions are faith-neutral by default. If you would like it, an
              optional faith package of prayers, Bible stories and worship songs is available to use at home.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="safe-title">
        <div className="wrap">
          <h2 id="safe-title">How sessions run safely, ages 2 to 4</h2>
          <div className="mt-8"><SafeHands /></div>
        </div>
      </section>

      <ComingSoon />
      <CtaBand />
    </>
  );
}
