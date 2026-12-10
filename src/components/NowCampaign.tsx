import Link from "next/link";
import { OHRH_SITE } from "@/data/campaign";

export function NowCampaign() {
  return (
    <section id="now" className="section section-now">
      <div className="section-inner" data-reveal>
        <p className="eyebrow">Now</p>
        <h2>Live asks</h2>
        <p className="lede">
          Operation Help Richard Heart — family at the helm; do what they ask.
        </p>
        <div className="now-grid">
          <Link className="now-card now-card--pulse" href="/call-to-action">
            <span className="now-card-name">Call to action</span>
            <span className="now-card-desc">
              One job: Operation Help Richard Heart — their asks
            </span>
            <span className="now-card-badge">/call-to-action</span>
          </Link>
          <a
            className="now-card now-card--pulse"
            href={OHRH_SITE.href}
            rel="noopener"
            target="_blank"
          >
            <span className="now-card-name">{OHRH_SITE.name}</span>
            <span className="now-card-desc">{OHRH_SITE.desc}</span>
            <span className="now-card-badge">{OHRH_SITE.badge}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
