import type { Metadata } from "next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { CallToAction } from "@/components/CallToAction";
import { SiteFooter } from "@/components/SiteFooter";
import { SkipIntro } from "@/components/SkipIntro";

export const metadata: Metadata = {
  title: "Call to action",
  description:
    "Community homework: join PulseChain socials, then do the surveys (Demand → Talent).",
  alternates: {
    canonical: "/call-to-action",
  },
  openGraph: {
    title: "Call to action — ihelpmaybe",
    description:
      "Join the socials, then do the surveys. Two jobs for the community.",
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
