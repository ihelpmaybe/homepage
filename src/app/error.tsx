"use client";

import { useEffect } from "react";
import Link from "next/link";
import { skipIntroNow } from "@/lib/blood-state";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="section section-mark page-fallback">
      <div className="section-inner">
        <p className="eyebrow">Error</p>
        <h2>Something broke.</h2>
        <p className="lede">Try again, or go back home.</p>
        <p className="page-fallback-actions">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Retry
          </button>
          <Link
            href="/"
            className="btn btn-ghost"
            onClick={() => skipIntroNow()}
          >
            Home
          </Link>
        </p>
      </div>
    </main>
  );
}
