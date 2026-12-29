import { site } from "@/content/site";
import type { FoundingAvailability } from "@/lib/founding-availability";
import { Eyebrow } from "./Eyebrow";
import { ButtonLink } from "./Button";

export function FoundingBand({ availability }: { availability: FoundingAvailability }) {
  const foundingOpen = availability !== null && availability.remaining > 0;
  const f = site.founding;
  return (
    <section aria-labelledby="founding-title" className="on-ink bg-ink text-paper">
      <div className="wrap grid items-center gap-6 py-10 md:grid-cols-[1fr_auto] md:py-12">
        <div>
          <Eyebrow left dark>Founding families, ages 2 to 4 only</Eyebrow>
          {foundingOpen ? (
            <>
              <h2 id="founding-title" className="mt-3 !text-[clamp(1.6rem,3.4vw,2.4rem)]">
                {availability?.remaining} of {availability?.total} founding places left
              </h2>
              <p className="mt-3 max-w-2xl text-paper/90">
                <span className="mr-2 inline-block size-2.5 rounded-full bg-clay align-middle" aria-hidden="true" />
                £{f.sessionFee} a session until {f.endsLabel}, then £{f.sessionFeeAfter} a session for as long as you stay.
                The standard rate is £{site.standardSessionFee} a session.
              </p>
            </>
          ) : availability ? (
            <>
              <h2 id="founding-title" className="mt-3 !text-[clamp(1.6rem,3.4vw,2.4rem)]">
                Founding places are full
              </h2>
              <p className="mt-3 max-w-2xl text-paper/90">New families with children aged 2 to 4 pay the standard rate of £{site.standardSessionFee} a session.</p>
            </>
          ) : (
            <>
              <h2 id="founding-title" className="mt-3 !text-[clamp(1.6rem,3.4vw,2.4rem)]">Ask about a place</h2>
              <p className="mt-3 max-w-2xl text-paper/90">The standard rate for ages 2 to 4 is £{site.standardSessionFee} a session.</p>
            </>
          )}
        </div>
        <ButtonLink href="/enquire" variant="light">
          {foundingOpen ? "Ask about a founding place" : "Make an enquiry"}
        </ButtonLink>
      </div>
    </section>
  );
}
