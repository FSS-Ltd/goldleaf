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
          <li>Afternoon sessions run {sessionTimeLabel}, on the days agreed on your Registration Form</li>
          <li>Small groups have up to {site.maxGroupSize} children</li>
          <li>For one to one sessions at home, a parent or carer stays in the house</li>
          <li>Sessions are faith-neutral unless you choose the Faith Moment for your child</li>
        </ul>
      </div>
      <div>
        <h2>Fees</h2>
        <ul className="mt-2">
          <li>Your monthly fee is the amount we agree with you for your days. Our <Link className="link-u" href="/#pricing">prices</Link> are on this website</li>
          <li>It covers 52 weeks of the year in 12 equal payments, so it stays the same every month</li>
          <li>It is due in advance on the 1st of each month</li>
          <li>Your child&rsquo;s place is confirmed once we receive your first payment</li>
          <li>The founding rate is £{founding.sessionFee} a session until {founding.endsLabel}, then £{founding.sessionFeeAfter}</li>
          <li>We give you one month&rsquo;s written notice of any other change to your fee</li>
        </ul>
      </div>
      <div>
        <h2>When a session does not go ahead</h2>
        <ul className="mt-2">
          <li>If we cancel a session, we offer you another session or a credit for it. You choose</li>
          <li>
            Planned holiday closures that we tell you about in advance, such as Christmas and bank holidays, are already covered by your
            monthly fee. There is no credit for these
          </li>
          <li>If your child is away or unwell, the fee still applies</li>
        </ul>
      </div>
      <div>
        <h2>Changing your mind in the first 14 days</h2>
        <p className="mt-2">
          You can cancel for any reason within 14 days of the day after you sign the Registration Form. Email {email} and say that you
          want to cancel. You do not need to use special wording.
        </p>
        <p className="mt-2">
          If the start date you give is within those 14 days, you are asking us to start then. You can still cancel, and you pay only for
          the sessions we provided before you told us. We refund the rest within 14 days, in the way you paid.
        </p>
      </div>
      <div>
        <h2>Ending your child&rsquo;s place</h2>
        <p className="mt-2">
          You or we can end the place with one month&rsquo;s written notice. Email counts. Fees are due until the notice ends, and we
          refund anything you have paid for after that date.
        </p>
      </div>
      <div>
        <h2>Collection</h2>
        <ul className="mt-2">
          <li>We release your child only to the adults named on your collection form</li>
          <li>If someone else needs to collect, tell us first and give them your collection password</li>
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
    </LegalPage>
  );
}
