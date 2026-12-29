import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Goldleaf Learning uses the details you send in an enquiry or to join a waiting list, and the details families give us for their child.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy notice", url: "/privacy", images: ["/opengraph-image.png"] },
};

const email = <a className="link-u" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;

export default function Privacy() {
  return (
    <LegalPage title="Privacy notice" updated={site.legal.updated}>
      <div>
        <h2>Who we are</h2>
        <p className="mt-2">
          {site.legal.name} is the controller of the personal data described here. You can reach us at {email}.
        </p>
        <p className="mt-2">
          This notice covers <a className="link-u" href="#enquiries">enquiries</a>,{" "}
          <a className="link-u" href="#waiting-lists">waiting lists</a>, and{" "}
          <a className="link-u" href="#families">families whose child has a place with us</a>.
        </p>
      </div>
      <div id="enquiries" className="scroll-mt-28">
        <h2>If you send an enquiry</h2>
        <p className="mt-2">When you send an enquiry we collect:</p>
        <ul className="mt-2">
          <li>your name and email address, so we can reply</li>
          <li>your phone number, if you choose to give it</li>
          <li>your child&rsquo;s age and your area</li>
          <li>for ages 2 to 4: the days a week you would like and where you would like sessions</li>
          <li>for ages 5 to 11: the sessions a week you would like, the subjects needed, and whether your child is home-educated or at school</li>
          <li>any message you write</li>
        </ul>
        <p className="mt-2">
          We do not ask for your child&rsquo;s name in an enquiry. We use these details only to reply to you. Our legal basis is your
          consent, which you give by ticking the box on the form. You can withdraw it at any time. If an enquiry does not become a
          booking, we delete it after 12 months.
        </p>
      </div>
      <div id="waiting-lists" className="scroll-mt-28">
        <h2>If you join a waiting list</h2>
        <p className="mt-2">
          When you join a waiting list we collect your email address and which product you asked about. We use them only to send you
          news about that product. Our legal basis is your consent. You can withdraw it at any time by emailing us. We keep your
          details until you ask us to stop, or until 12 months after the product launches, whichever is first.
        </p>
      </div>
      <div id="families" className="scroll-mt-28">
        <h2>If your child has a place with us</h2>
        <p className="mt-2">We collect these details from parents and carers, through the parent portal, on paper or by email:</p>
        <ul className="mt-2">
          <li>your child&rsquo;s name, date of birth, address, session days and, if you give it, gender</li>
          <li>parents&rsquo; and carers&rsquo; names, contact details and parental responsibility</li>
          <li>anyone who must not collect or have contact with your child</li>
          <li>emergency contacts, the adults who may collect your child, and a collection password</li>
          <li>allergies, medical conditions, medication, immunisations, food, toileting and your child&rsquo;s GP</li>
          <li>your child&rsquo;s family, languages, routines, likes, worries and any support needs</li>
          <li>your choices about photos, first aid, emergency treatment and the optional Faith Moment</li>
        </ul>
        <p className="mt-2">
          We also keep records of sessions, attendance and learning, the messages you send us, invoices and payments, and your portal
          account. If you start a form and stop, your answers are saved so you can finish later. They are deleted when you send the
          form or when your access ends.
        </p>
        <p className="mt-2">
          If you name someone else, such as an emergency contact, please tell them you have given us their details.
        </p>
      </div>
      <div>
        <h2>Why we use families&rsquo; details</h2>
        <ul className="mt-2">
          <li>
            <strong>To provide your child&rsquo;s place, teach them, keep records of sessions and take payment.</strong> We need this for
            our agreement with you.
          </li>
          <li>
            <strong>To keep children safe,</strong> including who we call and who may collect. This is our legitimate interest, and
            your child&rsquo;s.
          </li>
          <li>
            <strong>To care for your child&rsquo;s health, food and support needs.</strong> We need this for our agreement with you, and we
            also ask for your explicit consent on the form.
          </li>
          <li>
            <strong>To get help in an emergency.</strong> This protects your child&rsquo;s life or health.
          </li>
          <li>
            <strong>To act on a worry that a child is at risk of harm.</strong> This is our legitimate interest, under the part of the
            law that covers protecting children.
          </li>
          <li>
            <strong>To take and use photos, and to include your child in the Faith Moment.</strong> We do this only with your consent.
          </li>
          <li><strong>To keep financial records.</strong> Tax law requires this.</li>
        </ul>
        <p className="mt-2">
          You can withdraw consent at any time by emailing us. Saying no to photos or the Faith Moment never affects your
          child&rsquo;s place. If we cannot hold the health details we need to keep your child safe, we may not be able to care for them.
        </p>
        <p className="mt-2">We do not sell your details, use them for advertising, or make automated decisions about you or your child.</p>
      </div>
      <div>
        <h2>Who else sees it</h2>
        <p className="mt-2">
          Only the Goldleaf staff who need your details can see them. Other families cannot. If two parents use the portal, each sees
          their own answers and only whether the other has returned a form.
        </p>
        <p className="mt-2">
          We share details with doctors or the emergency services if your child needs urgent help. If we are worried that a child is
          at risk of harm, we may share details with children&rsquo;s services or the police, and we may not be able to tell you first.
        </p>
        <p className="mt-2">These companies provide the services we run on, and handle details for us under contract:</p>
        <ul className="mt-2">
          <li>Neon stores the portal&rsquo;s records, in Germany</li>
          <li>Vercel hosts this website and the portal</li>
          <li>Clerk handles portal sign-in</li>
          <li>Resend delivers our email, including enquiries and waiting-list sign-ups. Answers on your child&rsquo;s forms are never emailed</li>
        </ul>
        <p className="mt-2">
          Vercel, Clerk and Resend are based in the United States and may handle details there. Their contracts include the protections
          UK law asks for when details leave the UK. Ask us if you would like to see them.
        </p>
      </div>
      <div>
        <h2>How long we keep families&rsquo; details</h2>
        <ul className="mt-2">
          <li>The registration form and invoices: 6 years after your child leaves</li>
          <li>
            Health, emergency contact and collection, photo, Faith Moment and All About Me forms, and learning, attendance and message
            records: 1 year after your child leaves
          </li>
          <li>Photos and videos of your child: 1 year after your child leaves, or sooner if you withdraw your consent</li>
        </ul>
        <p className="mt-2">We may keep a record for longer if we need it for a safeguarding concern, an accident or a legal claim.</p>
      </div>
      <div>
        <h2>Cookies</h2>
        <p className="mt-2">
          Our public pages do not use cookies. We use Vercel Analytics to count visits, and it does not track you across other sites. The
          portal uses only the cookies needed to sign you in and keep your account secure.
        </p>
      </div>
      <div>
        <h2>Your rights</h2>
        <p className="mt-2">
          You can ask to see, correct, delete or receive a copy of your details or your child&rsquo;s, ask us to limit how we use them, or
          object. Email {email}. We will reply within one month. We will tell you if the law means we must keep something.
        </p>
        <p className="mt-2">
          If you are unhappy with how we handle your details, please tell us so we can put it right. We will acknowledge your complaint
          within 30 days, look into it and tell you the outcome. You can also complain to the
          Information Commissioner&rsquo;s Office at <a className="link-u" href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.
        </p>
        <p className="mt-2">Our <Link className="link-u" href="/terms">Terms and Conditions</Link> cover sessions and fees.</p>
      </div>
    </LegalPage>
  );
}
