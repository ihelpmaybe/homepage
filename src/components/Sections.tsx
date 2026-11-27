import { CONTACT_HANDLE, CONTACT_URL } from "@/data/contact";
import { SiteFooter } from "./SiteFooter";
import { CloneTools, OtherTools, WorkTools } from "./HubTools";
import { NowCampaign } from "./NowCampaign";

export function Sections() {
  return (
    <>
      <NowCampaign />

      <section id="about" className="section section-mark">
        <div className="section-inner" data-reveal>
          <p className="eyebrow">About</p>
          <h2>Own your keys. Own your time.</h2>
          <p className="lede">
            I&apos;ve always believed that people should have more control over
            their own lives, their money, and their future. That&apos;s what
            drew me to decentralization and eventually to HEX and PulseChain.
          </p>
          <p className="lede">
            What I love about HEX is the idea of rewarding patience and thinking
            long-term. PulseChain gives me a place to build, experiment, and
            contribute to something I genuinely believe in.
          </p>
          <p className="lede">
            This little corner of the internet is where I share what I&apos;m
            working on. I enjoy building things, solving problems, and making
            crypto a little easier for everyone to use.
          </p>
          <p className="lede">
            Everything here is built with curiosity, care, and a belief in what
            we can create together.
          </p>
        </div>
      </section>

      <WorkTools />

      <CloneTools />

      <OtherTools />

      <section id="contact" className="section section-contact">
        <div className="section-inner" data-reveal>
          <p className="eyebrow">Contact</p>
          <h2>Got a bug? Want to hire me?</h2>
          <p className="lede">
            Please be careful with my software. When people don’t use what I
            build, I move on. If you find a bug, bring it — I’ll do my best.
            No expectations.
          </p>
          <a
            className="btn btn-primary"
            href={CONTACT_URL}
            rel="noopener"
            target="_blank"
          >
            {CONTACT_HANDLE}
          </a>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
