import type { Metadata } from "next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { AboutCrypto } from "@/components/AboutCrypto";
import { SiteFooter } from "@/components/SiteFooter";
import { SkipIntro } from "@/components/SkipIntro";

export const metadata: Metadata = {
  title: "About cryptocurrency",
  description:
    "How to donate cryptocurrency privately — exchanges, self-custody, and Monero.",
  openGraph: {
    title: "About cryptocurrency — ihelpmaybe",
    description:
      "How to donate cryptocurrency privately — exchanges, self-custody, and Monero.",
    images: [
      {
        url: "/logo-mark.png",
        width: 1024,
        height: 1024,
        alt: "ihelpmaybe mark",
      },
    ],
  },
};

export default function AboutCryptoPage() {
  return (
    <SmoothScroll>
      <SkipIntro />
      <div className="site-shell">
        <Nav />
        <main>
          <AboutCrypto />
        </main>
        <SiteFooter />
      </div>
    </SmoothScroll>
  );
}
