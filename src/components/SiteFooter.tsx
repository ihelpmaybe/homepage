"use client";

import { useState } from "react";
import { UNBLOCK_FORM } from "@/data/campaign";
import { FOOTER_DONATION } from "@/data/wallets";

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function SiteFooter() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(FOOTER_DONATION.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="site-footer">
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
        <div className="site-footer-donate">
          <span className="site-footer-donate-label">
            {FOOTER_DONATION.label}
          </span>
          <code
            className="site-footer-donate-addr"
            title={FOOTER_DONATION.address}
          >
            {shortAddr(FOOTER_DONATION.address)}
          </code>
          <button
            type="button"
            className="site-footer-donate-copy"
            onClick={copy}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <span className="site-footer-year">© 2027</span>
      </div>
    </footer>
  );
}
