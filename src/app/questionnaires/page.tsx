import type { Metadata } from "next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Questionnaires } from "@/components/Questionnaires";
import { SiteFooter } from "@/components/SiteFooter";
import { SkipIntro } from "@/components/SkipIntro";

export const metadata: Metadata = {
  title: "Questionnaires",
  description:
    "Ranked PulseChain Network Google Forms — start at 1 Demand, then 2 Talent.",
};

export default function QuestionnairesPage() {
  return (
    <SmoothScroll>
      <SkipIntro />
      <div className="site-shell">
        <Nav />
        <main>
          <Questionnaires />
        </main>
        <SiteFooter />
      </div>
    </SmoothScroll>
  );
}
