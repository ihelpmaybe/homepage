import Link from "next/link";
import {
  homeworkLater,
  homeworkPrimary,
  homeworkRequestAdd,
  type HomeworkItem,
} from "@/data/call-to-action";
import { CONTACT_HANDLE } from "@/data/contact";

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
  const body = featured ? (
    <>
      {item.rank != null ? (
        <span className="homework-door-step">Step {item.rank}</span>
      ) : (
        <span className="homework-door-step">X · DMs</span>
      )}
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
          Two jobs for everyone: <strong>join the socials</strong>, then{" "}
          <strong>do the surveys</strong>. Want something else on this list?
          DM on X.
        </p>

        <h2 className="survey-h3">Do this first</h2>
        <p className="survey-note">
          One, then two. Socials put you in the rooms. Surveys tell the network
          what to build.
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
          Optional — only when socials and surveys are done.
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
