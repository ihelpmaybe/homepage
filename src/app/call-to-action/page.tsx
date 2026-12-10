import type { Metadata } from "next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { CallToAction } from "@/components/CallToAction";
import { SiteFooter } from "@/components/SiteFooter";
import { SkipIntro } from "@/components/SkipIntro";

export const metadata: Metadata = {
  title: "Call to action",
  description:
    "One job: Operation Help Richard Heart — do what they ask. DM on X to request adds.",
  alternates: {
    canonical: "/call-to-action",
  },
  openGraph: {
    title: "Call to action — ihelpmaybe",
    description:
      "Operation Help Richard Heart only — follow their asks. DM on X to request adds.",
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
