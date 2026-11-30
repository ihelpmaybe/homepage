import Link from "next/link";
import { surveyOptional, surveyRanked } from "@/data/campaign";

function DoorCard({
  name,
  desc,
  href,
  rank,
}: {
  name: string;
  desc: string;
  href: string;
  rank?: number;
}) {
  return (
    <a className="survey-card" href={href} rel="noopener" target="_blank">
      {rank != null ? <span className="survey-rank">{rank}</span> : null}
      <span className="survey-name">{name}</span>
      <span className="survey-desc">{desc}</span>
      <span className="survey-badge">Google Form</span>
    </a>
  );
}

export function Questionnaires() {
  return (
    <section className="section section-surveys page-surveys">
      <div className="section-inner" data-reveal>
        <p className="eyebrow">
          <Link href="/">ihelpmaybe</Link> · pulsechain network
        </p>
        <h2>Questionnaires</h2>
        <p className="lede">
          Do them in order. <strong>1 Demand → 2 Talent</strong> first. One form
          beats none.
        </p>

        <h3 className="survey-h3">Do in order</h3>
        <p className="survey-note">
          1 Demand · 2 Talent · then Projects → Content → Education → Onboarding
          → lane doors. Stop when you’ve said the useful part.
        </p>
        <div className="survey-grid">
          {surveyRanked.map((door) => (
            <DoorCard key={door.id} {...door} />
          ))}
        </div>

        <h3 className="survey-h3">Optional</h3>
        <p className="survey-note">Only if that lane is you — after 1–2.</p>
        <div className="survey-grid">
          {surveyOptional.map((door) => (
            <DoorCard key={door.id} {...door} />
          ))}
        </div>
      </div>
    </section>
  );
}
