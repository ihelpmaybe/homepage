import { SmoothScroll } from "@/components/SmoothScroll";
import { SceneCanvas } from "@/components/scene/SceneCanvas";
import { Splash } from "@/components/Splash";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Sections } from "@/components/Sections";
import { SiteFooter } from "@/components/SiteFooter";
import { HubChrome } from "@/components/HubChrome";

export default function Home() {
  return (
    <SmoothScroll>
      <SceneCanvas />
      <div className="site-shell">
        <Nav />
        <main>
          <Hero />
          <Sections />
        </main>
        <SiteFooter />
      </div>
      <Splash />
      <HubChrome />
    </SmoothScroll>
  );
}
