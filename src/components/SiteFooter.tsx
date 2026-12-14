import { UNBLOCK_FORM } from "@/data/campaign";
import { IhmbFooter } from "./IhmbFooter";

/**
 * Hub chrome above the shared footer: brand + Twitter unblock.
 * Hub / Surveys / Socials / X live in IhmbFooter.
 */
export function SiteFooter() {
  return (
    <>
      <aside className="site-footer" aria-label="Site">
        <div className="site-footer-meta">
          <span>ihelpmaybe</span>
          <a
            className="site-footer-unblock"
            href={UNBLOCK_FORM.href}
            rel="noopener"
            target="_blank"
          >
            {UNBLOCK_FORM.name}
          </a>
        </div>
        <div className="site-footer-aside">
          <span className="site-footer-year">© 2027</span>
        </div>
      </aside>
      <IhmbFooter />
    </>
  );
}
