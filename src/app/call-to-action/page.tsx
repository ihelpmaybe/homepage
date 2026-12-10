import type { Metadata } from "next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { CallToAction } from "@/components/CallToAction";
import { SiteFooter } from "@/components/SiteFooter";
import { SkipIntro } from "@/components/SkipIntro";

export const metadata: Metadata = {
  title: "Call to action",
  description:
    "Community homework: help the Richard Heart case first, then socials and surveys. DM on X to request adds.",
  alternates: {
    canonical: "/call-to-action",
  },
  openGraph: {
    title: "Call to action — ihelpmaybe",
    description:
      "Help the Richard Heart case first. Then socials, surveys, or DM on X to request adds.",
    url: "/call-to-action",
  },
};

export default function CallToActionPage() {
  return (
    <SmoothScroll>
      <SkipIntro />
      <div className="site-shell">
        <Nav />
        <main>
          <CallToAction />
        </main>
        <SiteFooter />
      </div>
    </SmoothScroll>
  );
}
