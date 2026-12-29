import Link from "next/link";
import { nav } from "@/content/nav";
import { site, areaLabel } from "@/content/site";

const pages = [
  ...nav.flatMap((n) => ("href" in n ? [n] : n.items)),
  { href: "/how-we-teach", label: "How we teach" },
  { href: "/enquire", label: "Send an enquiry" },
];

export function Footer() {
  return (
    <footer className="section-deep border-t border-line">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="font-display text-2xl">{site.name}</p>
          <p className="mt-2 text-ink-soft">Tutoring for ages 2 to 11, and resources for home-educating families.</p>
          <p className="mt-6 font-semibold">Where we teach</p>
          <p className="mt-2 text-ink-soft">{areaLabel}. For ages 2 to 4, at a local church or one to one in your home.</p>
          <p className="mt-6 font-semibold">Get in touch</p>
          {site.contactEmail && (
            <p>
              <a className="link-u break-all" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            </p>
          )}
          <p>
            <a className="link-u" href={site.instagram.url}>Instagram {site.instagram.handle}</a>
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="columns-2 gap-x-6 sm:gap-x-8">
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="link-u">{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-wrap justify-between gap-3 py-5 text-sm text-ink-soft">
          <p>&copy; {site.name}</p>
          <p className="flex gap-5">
            <Link href="/terms" className="link-u">Terms</Link>
            <Link href="/privacy" className="link-u">Privacy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
