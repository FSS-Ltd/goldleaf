import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Clock, House, Sprout, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { FoundingButton, LiveFoundingBand, LivePricing, Pricing } from "@/components/FoundingContent";
import { ComingSoon } from "@/components/ComingSoon";
import { Eyebrow } from "@/components/Eyebrow";
import { Faq } from "@/components/Faq";
import { FoundingBand } from "@/components/FoundingBand";
import { JsonLd } from "@/components/JsonLd";
import { SafeHands } from "@/components/SafeHands";
import { SessionTimeline } from "@/components/SessionTimeline";
import { SubjectGrid } from "@/components/SubjectGrid";
import { SoundTiles } from "@/components/SoundTiles";
import { SoundMoment } from "@/components/SoundMoment";
import { StagePath } from "@/components/StagePath";
import { site, sessionEndLabel, sessionTimeLabel } from "@/content/site";
import { earlyYearsFaqs } from "@/content/faq";
import { breadcrumbSchema } from "@/lib/schema-org";

const description = "Play-based early learning for ages 2 to 4 in Ashford, Kent: phonics, maths, science, art and music, in small groups at a church or one to one.";

const title = "Phonics & Early Years Tutor in Ashford, Kent | Goldleaf";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/tutoring/early-years" },
  openGraph: { title, description, url: "/tutoring/early-years", images: ["/opengraph-image.png"] },
  twitter: { card: "summary_large_image", description },
};

const included = [
  "A play-based starting check",
  "A handover note after each session",
  "A weekly home card",
  "An end-of-unit review",
  "The parent portal",
];

const facts = [
  { icon: Sprout, title: "Ages 2 to 4", text: "For children not yet in school." },
  { icon: UserRound, title: "Small groups", text: `Ages 2 to 4 only: up to ${site.maxGroupSize} children, so every child gets plenty of attention. One to one is available on request.` },
  { icon: House, title: "Home or church", text: "Group sessions take place at a local church room in Ashford. One to one sessions can be there or in your home, at the same price as a group." },
  { icon: Clock, title: "Café for parents", text: `To help children settle and focus, parents do not stay in the session room. You are welcome to wait in the café, or drop off and collect at ${sessionEndLabel}.` },
];

export default function EarlyYears() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Tutoring", path: "/tutoring" }, { name: "Early Years", path: "/tutoring/early-years" }])} />

      {/* Hero */}
      <section className="section pb-12 md:pb-20">
        <div className="wrap grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-14">
          <div>
            <Eyebrow left>Tutoring in Ashford, Kent</Eyebrow>
            <h1 className="mt-4">A gentle head start in learning for 2 to 4 year olds in Ashford</h1>
            <p className="prose-x mt-6 text-ink-soft">
              Play-based sessions across reading, maths, science, art and music, with one clear reading path from first
              sounds to first books. Small groups at a local church are for ages 2 to 4 only. One to one is at the church
              or in your home, at the same price as a group.
            </p>
            <p className="mt-4 font-semibold">Sessions start {site.earlyYearsStartLabel}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Suspense fallback={<ButtonLink href="/enquire">Make an enquiry</ButtonLink>}><FoundingButton /></Suspense>
              <ButtonLink href="/how-we-teach" variant="ghost">See how we teach</ButtonLink>
            </div>
          </div>
          <SoundTiles />
        </div>
      </section>

      <Suspense fallback={<FoundingBand availability={null} />}><LiveFoundingBand /></Suspense>

      {/* Subjects */}
      <section className="section" aria-labelledby="subjects-title">
        <div className="wrap">
          <Eyebrow left>What we teach</Eyebrow>
          <h2 id="subjects-title" className="mt-3">Every part of early learning, not just reading</h2>
          <p className="prose-x mt-4 text-ink-soft">
            Sessions mix nine short subjects across the week, so your child builds language, number sense, curiosity,
            coordination and confidence together.
          </p>
          <div className="mt-8"><SubjectGrid /></div>
          <p className="mt-6">
            <Link href="/how-we-teach#subjects-title" className="link-u font-semibold">
              See what each subject covers at each age
            </Link>
          </p>
        </div>
      </section>

      {/* Session */}
      <section className="section" aria-labelledby="session-title">
        <div className="wrap grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
          <div>
            <Eyebrow left>A session</Eyebrow>
            <h2 id="session-title" className="mt-3">What a session looks like</h2>
            <p className="prose-x mt-4 text-ink-soft">
              Sessions run from {sessionTimeLabel}, with short, varied, play-based activities. Songs, movement, a story, counting games,
              discovery and making, with phonics woven through it.
            </p>
            <p className="mt-4 font-semibold">You get a short handover note at the end of every session.</p>
          </div>
          <SessionTimeline />
        </div>
      </section>

      {/* Reading path */}
      <section className="section section-deep" aria-labelledby="path-title">
        <div className="wrap grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
          <div className="md:sticky md:top-28 md:self-start">
            <Eyebrow left>One reading path</Eyebrow>
            <h2 id="path-title" className="mt-3">From first sounds to first books</h2>
            <p className="prose-x mt-4 text-ink-soft">
              We teach in the common UK order, so your child&rsquo;s sounds match what Reception uses. Each stage builds on the last.
            </p>
            <p className="mt-6">
              <Link href="/how-we-teach" className="link-u font-semibold">
                See every sound and tricky word, stage by stage
              </Link>
            </p>
          </div>
          <StagePath />
        </div>
      </section>

      {/* Who it's for */}
      <section className="section" aria-labelledby="who-title">
        <div className="wrap">
          <Eyebrow left>Who it&rsquo;s for</Eyebrow>
          <h2 id="who-title" className="mt-3">Early learning, built around your child</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon aria-hidden="true" className="size-8 text-clay" />
                <h3 className="mt-3">{title}</h3>
                <p className="mt-1 text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Included */}
      <section className="section section-deep" aria-labelledby="included-title">
        <div className="wrap-4xl">
          <h2 id="included-title">What is included</h2>
          <ul className="mt-8 border-b border-line">
            {included.map((item) => (
              <li key={item} className="border-t border-line py-4 font-display text-[clamp(1.4rem,3.2vw,2.25rem)] leading-tight">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SoundMoment />

      {/* Pricing */}
      <section id="pricing" className="section section-deep" aria-labelledby="pricing-title">
        <div className="wrap">
          <div className="max-w-2xl">
            <Eyebrow left>Pricing</Eyebrow>
            <h2 id="pricing-title" className="mt-3">Clear prices, per child, ages 2 to 4</h2>
          </div>
          <Suspense fallback={<Pricing availability={null} />}><LivePricing /></Suspense>
          <div className="mt-8"><ButtonLink href="/enquire">Ask about a place</ButtonLink></div>
        </div>
      </section>

      {/* Safe hands */}
      <section className="section" aria-labelledby="safe-title">
        <div className="wrap">
          <Eyebrow left>Safe hands</Eyebrow>
          <h2 id="safe-title" className="mt-3">How sessions run safely</h2>
          <div className="mt-8"><SafeHands /></div>
        </div>
      </section>

      <section id="faq" className="section section-deep" aria-labelledby="faq-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.6fr_1.4fr] md:gap-14">
          <h2 id="faq-title" className="md:sticky md:top-28 md:self-start">Early Years questions, ages 2 to 4</h2>
          <Faq items={earlyYearsFaqs} />
        </div>
      </section>

      <ComingSoon />
      <CtaBand />
    </>
  );
}
