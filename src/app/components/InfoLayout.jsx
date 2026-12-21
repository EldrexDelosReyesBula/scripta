import Link from "next/link";
import SiteFooter from "./SiteFooter.jsx";

export default function InfoLayout({ eyebrow, title, description, source, children }) {
  return (
    <main className="info-page">
      <header className="info-header">
        <Link className="brand" href="/" aria-label="Scripta home">
          <span className="brand-icon"><img src="/icons/scripta-192.png" alt="" /></span>
          <span>Scripta</span>
        </Link>
        <nav aria-label="Page actions">
          <Link className="info-nav-link" href="/guide">Guide</Link>
          <Link className="info-nav-link" href="/help">Help</Link>
          <Link className="info-nav-link" href="/docs">Docs</Link>
          <Link className="button button-primary" href="/">Open the desk</Link>
        </nav>
      </header>
      <article className="info-content">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="info-description">{description}</p>
        {source && (
          <p className="info-source">
            <a href={source.href} target="_blank" rel="noreferrer">
              {source.label || "View on GitHub"} ↗
            </a>
          </p>
        )}
        <div className="info-rule" />
        <div className="info-body">{children}</div>
        <div className="info-back"><Link href="/">← Back to Scripta</Link></div>
      </article>
      <SiteFooter />
    </main>
  );
}
