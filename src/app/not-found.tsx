import Link from "next/link";

export default function NotFound() {
  return (
    <main className="section section-mark page-fallback">
      <div className="section-inner">
        <p className="eyebrow">404</p>
        <h2>Page not found.</h2>
        <p className="lede">That route does not exist.</p>
        <p className="page-fallback-actions">
          <Link href="/" className="btn btn-primary">
            Back home
          </Link>
        </p>
      </div>
    </main>
  );
}
