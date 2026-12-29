import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { sessionTimeLabel, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The agreement between Goldleaf Learning and families for tutoring sessions: places, fees, missed sessions and cancelling.",
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms and Conditions", url: "/terms", images: ["/opengraph-image.png"] },
};

const { legal, founding } = site;
const email = <a className="link-u" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;

export default function Terms() {
  return (
    <LegalPage title="Terms and Conditions" updated={legal.updated}>
      <div>
        <h2>Who this agreement is between</h2>
        <p className="mt-2">
          These terms are between {legal.name} (&ldquo;Goldleaf&rdquo;, &ldquo;we&rdquo;) and the parent or carer who signs the
          Registration Form. You must have parental responsibility for the child.
        </p>
        <p className="mt-2">
          You can reach us at {email}{legal.address && <> or by post at {legal.address}</>}.
          {legal.companyNumber && ` ${legal.name} is registered in England and Wales, company number ${legal.companyNumber}.`}
        </p>
      </div>
      <div>
        <h2>Sessions</h2>
        <ul className="mt-2">
          <li>Early Years sessions, for ages 2 to 4, run {sessionTimeLabel}. Small groups have up to {site.maxGroupSize} children</li>
          <li>Primary sessions, for ages 5 to 11, are one to one and last 1 hour, at times we agree with you</li>
          <li>Your child comes on the days agreed on your Registration Form</li>
          <li>For one to one sessions at home, a parent or carer stays in the house</li>
          <li>Sessions are faith-neutral unless you choose the Faith Moment for your child</li>
        </ul>
      </div>
      <div>
        <h2>Fees</h2>
        <ul className="mt-2">
          <li>Your monthly fee is the amount we agree with you for your days. Our <Link className="link-u" href="/tutoring#pricing">prices</Link> are on this website</li>
          <li>It covers 52 weeks of the year in 12 equal payments, so it stays the same every month</li>
          <li>It is due in advance on the 1st of each month</li>
          <li>Your child&rsquo;s place is confirmed once we receive your first payment</li>
          <li>If you have an Early Years founding place, your rate is £{founding.sessionFee} a session until {founding.endsLabel}, then £{founding.sessionFeeAfter}</li>
          <li>
            We give you at least one month&rsquo;s written notice of any other change to your fee. You can end the place before the new
            fee starts, and you will not pay it
          </li>
        </ul>
      </div>
      <div>
        <h2>When a session does not go ahead</h2>
        <ul className="mt-2">
          <li>If we cancel a session, we offer you another session or a credit for it. You choose</li>
          <li>
            Bank holidays, Christmas and other closure dates we give you at least one month ahead are already covered by your monthly
            fee. There is no credit for these
          </li>
          <li>If your child is away or unwell, the fee still applies</li>
        </ul>
      </div>
      <div>
        <h2>Changing your mind in the first 14 days</h2>
        <p className="mt-2">
          You can cancel for any reason up to 14 days after the day we confirm your place. Email {email} and say that you want to
          cancel. You can use the form at the end of this page, but you do not have to.
        </p>
        <p className="mt-2">
          On the Registration Form you ask us to start on your chosen date, even if it falls within those 14 days. You can still cancel,
          and you pay only for the sessions we provided before you told us. We refund the rest within 14 days, in the way you paid.
        </p>
      </div>
      <div>
        <h2>Ending your child&rsquo;s place</h2>
        <p className="mt-2">
          You or we can end the place with one month&rsquo;s written notice. Email counts. Fees are due until the notice ends, and we
          refund anything you have paid for after that date, and any unused credit.
        </p>
      </div>
      <div>
        <h2>Collection</h2>
        <ul className="mt-2">
          <li>
            We release your child only to the adults named on your collection form, or to someone you have told us about first who gives
            your collection password
          </li>
          <li>Please collect promptly. If you are running late, call or message us as soon as you can</li>
        </ul>
      </div>
      <div>
        <h2>Keeping your child safe</h2>
        <p className="mt-2">
          Tell us straight away if anything changes about your child&rsquo;s health, allergies, medication, contacts or who may collect.
          Medication at sessions needs a separate signed consent.
        </p>
      </div>
      <div>
        <h2>Your details</h2>
        <p className="mt-2">Our <Link className="link-u" href="/privacy">privacy notice</Link> explains how we use the information you give us.</p>
      </div>
      <div>
        <h2>If something goes wrong</h2>
        <p className="mt-2">
          Email {email} and we will do our best to put it right. Nothing in these terms takes away your legal rights. The law of England
          and Wales applies.
        </p>
      </div>
      <div>
        <h2>Cancellation form</h2>
        <p className="mt-2">Fill this in and send it to us only if you want to cancel in the first 14 days.</p>
        <div className="mt-3 grid max-w-[65ch] gap-2 border-l-4 border-line pl-4">
          <p>To {legal.name}{legal.address && `, ${legal.address}`}, {site.contactEmail}:</p>
          <p>I/We give notice that I/we cancel my/our contract for the supply of tutoring sessions.</p>
          <p>Ordered on:</p>
          <p>Name of parent or carer:</p>
          <p>Address of parent or carer:</p>
          <p>Signature (only if you send this on paper):</p>
          <p>Date:</p>
        </div>
      </div>
    </LegalPage>
  );
}
