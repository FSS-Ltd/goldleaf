import Link from "next/link";
import { productIds, products } from "@/content/products";
import { ButtonLink } from "./Button";
import { Eyebrow } from "./Eyebrow";

export function ComingSoon() {
  return (
    <section className="section" aria-labelledby="soon-title">
      <div className="wrap">
        <Eyebrow left>Coming soon</Eyebrow>
        <h2 id="soon-title" className="mt-3">More from Goldleaf</h2>
        <ul className="mt-8 border-b border-line">
          {productIds.map((id) => {
            const p = products[id];
            return (
              <li key={id} className="grid items-center gap-4 border-t border-line py-6 md:grid-cols-[1fr_auto] md:gap-10">
                <div>
                  <h3><Link href={p.href} className="link-u">{p.name}</Link></h3>
                  <p className="font-semibold text-gold-ink">{p.status}</p>
                  <p className="prose-x mt-2 text-ink-soft">{p.summary}</p>
                </div>
                <ButtonLink href={`${p.href}#waiting-list`} variant="ghost" className="justify-self-start">{p.button}</ButtonLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
