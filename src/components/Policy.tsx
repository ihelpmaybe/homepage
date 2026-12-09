import Link from "next/link";
import { policyFocus, policyPoints } from "@/data/policy";

export function Policy() {
  const empty = policyFocus.length === 0 && policyPoints.length === 0;

  return (
    <section className="section section-policy page-policy">
      <div className="section-inner" data-reveal>
        <p className="eyebrow">Policy</p>
        <h1>Site notes</h1>
        {empty ? (
          <>
            <p className="lede">Nothing published here yet.</p>
            <p className="lede">
              <Link href="/">← Back home</Link>
            </p>
          </>
        ) : (
          <>
            {policyFocus.length > 0 ? (
              <div className="policy-focus">
                <p className="policy-focus-lead">Focus:</p>
                <ul className="policy-focus-list">
                  {policyFocus.map((line) => (
                    <li key={line}>
                      <span className="policy-focus-value">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <ol className="policy-list">
              {policyPoints.map((point, i) => (
                <li key={i}>
                  <span className="policy-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="policy-text">{point}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
