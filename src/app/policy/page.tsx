import type { Metadata } from "next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Policy } from "@/components/Policy";
import { SiteFooter } from "@/components/SiteFooter";
import { SkipIntro } from "@/components/SkipIntro";

export const metadata: Metadata = {
  title: "Site notes",
  description: "Optional site notes for ihelpmaybe.",
  openGraph: {
    title: "Site notes — ihelpmaybe",
    description: "Optional site notes for ihelpmaybe.",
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

export default function PolicyPage() {
  return (
    <SmoothScroll>
      <SkipIntro />
      <div className="site-shell">
        <Nav />
        <main>
          <Policy />
        </main>
        <SiteFooter />
      </div>
    </SmoothScroll>
  );
}
