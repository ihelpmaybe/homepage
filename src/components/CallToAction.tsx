import Link from "next/link";
import {
  homeworkLater,
  homeworkPrimary,
  homeworkRequestAdd,
  type HomeworkItem,
} from "@/data/call-to-action";
import { CONTACT_HANDLE } from "@/data/contact";
import { OHRH_SITE } from "@/data/campaign";

function HomeworkCard({
  item,
  featured = false,
}: {
  item: HomeworkItem;
  featured?: boolean;
}) {
  const className = featured
    ? "homework-door homework-door--loud"
    : "survey-card homework-card";
  const stepLabel =
    item.rank != null
      ? `Step ${item.rank}`
      : item.badge ?? null;
  const body = featured ? (
    <>
      {stepLabel ? (
        <span className="homework-door-step">{stepLabel}</span>
      ) : null}
      <span className="homework-door-title">{item.title}</span>
      <span className="homework-door-why">{item.why}</span>
      <span className="homework-door-go">{item.action} →</span>
    </>
  ) : (
    <>
      {item.rank != null ? (
        <span className="survey-rank">{item.rank}</span>
      ) : null}
      <span className="survey-name">{item.title}</span>
      <span className="survey-desc">{item.why}</span>
      <span className="survey-badge">{item.action}</span>
    </>
  );

  if (item.external) {
    return (
      <a
        className={className}
        href={item.href}
        rel="noopener"
        target="_blank"
      >
        {body}
      </a>
    );
  }

  return (
    <Link className={className} href={item.href}>
      {body}
    </Link>
  );
}

export function CallToAction() {
  return (
    <section className="section section-surveys page-surveys page-cta">
      <div className="section-inner" data-reveal>
        <p className="eyebrow">
          <Link href="/">ihelpmaybe</Link> · community homework
        </p>
        <h1>Call to action</h1>
        <p className="lede">
          The Richard Heart family is at the helm. This is{" "}
          <strong>{OHRH_SITE.name}</strong> — we do what they ask, not a
          homework list we invented. Start with the campaign kit.
        </p>

        <h2 className="survey-h3">Do this first</h2>
        <p className="survey-note">
          One job: follow their asks. Open the kit, then the operation site if
          you need the full case page.
        </p>
        <div className="homework-doors">
          {homeworkPrimary.map((item) => (
            <HomeworkCard key={item.id} item={item} featured />
          ))}
        </div>

        <h2 className="survey-h3">Request an add</h2>
        <p className="survey-note">
          Missing homework? Open{" "}
          <a href={homeworkRequestAdd.href} rel="noopener" target="_blank">
            {CONTACT_HANDLE}
          </a>{" "}
          and send a DM with what to add.
        </p>
        <div className="homework-doors homework-doors--single">
          <HomeworkCard item={homeworkRequestAdd} featured />
        </div>

        <h2 className="survey-h3">After that</h2>
        <p className="survey-note">
          Optional — only if you still want network socials or surveys.
        </p>
        <div className="survey-grid">
          {homeworkLater.map((item) => (
            <HomeworkCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
