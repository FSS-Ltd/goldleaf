import type { Metadata, Viewport } from "next";
import { Fraunces, Lexend } from "next/font/google";
import { site, areaLabel } from "@/content/site";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});
const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#fef8f3" };

const description = "Tutoring for ages 2 to 11 in Ashford, Kent, and resources on the way for families who teach at home.";

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: `${site.service}, ${areaLabel}`,
    template: `%s | ${site.name}`,
  },
  description,
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: site.name,
    description,
  },
  twitter: { card: "summary_large_image", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" data-scroll-behavior="smooth" className={`${fraunces.variable} ${lexend.variable}`}>
      <body className="flex min-h-screen flex-col">
        {children}
      </body>
    </html>
  );
}
