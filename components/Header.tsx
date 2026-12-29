import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { nav } from "@/content/nav";
import { ButtonLink } from "./Button";
import { DesktopNav } from "./DesktopNav";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <header className="site-header relative border-b border-line bg-paper md:sticky md:top-0 md:z-40">
      <div className="wrap flex items-center justify-between gap-4 py-3">
        <Link href="/" aria-label="Goldleaf Learning, home" className="block transition-transform duration-200 hover:-rotate-1 hover:scale-[1.03]">
          <Image
            src="/brand/goldleaf-wordmark-trim.webp"
            alt="Goldleaf Learning"
            width={1482}
            height={435}
            priority
            sizes="(min-width: 768px) 150px, 135px"
            className="h-10 w-auto md:h-11"
          />
        </Link>
        <Suspense><DesktopNav items={nav} /></Suspense>
        <div className="flex items-center gap-3">
          <ButtonLink href="/enquire" className="!min-h-11 !px-5 !py-2 text-[0.95rem]">
            Enquire
          </ButtonLink>
          <Suspense fallback={<span className="size-12 lg:hidden" />}><MobileNav items={nav} /></Suspense>
        </div>
      </div>
    </header>
  );
}
