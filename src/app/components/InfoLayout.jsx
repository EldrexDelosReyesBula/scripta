import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react/ssr";
import SiteFooter from "./SiteFooter.jsx";
import styles from "./InfoLayout.module.css";

export default function InfoLayout({
  eyebrow,
  title,
  description,
  source,
  previous,
  next,
  children,
}) {
  const hasPager = Boolean(previous || next);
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
        <div className="info-back">
          <Link href="/">
            <ArrowLeft size={13} aria-hidden="true" />
            <span>Back to Scripta</span>
          </Link>
        </div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="info-description">{description}</p>
        {source && (
          <p className="info-source">
            <a href={source.href} target="_blank" rel="noreferrer">
              <span>{source.label || "View on GitHub"}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </p>
        )}
        <div className="info-rule" />
        <div className="info-body">{children}</div>
        {hasPager && (
          <nav className={styles.pager} aria-label="Previous and next pages">
            {previous ? (
              <Link className={`${styles.link} ${styles.previous}`} href={previous.href} rel="prev">
                <span className={styles.label}>
                  <ArrowLeft size={12} aria-hidden="true" />
                  Previous
                </span>
                <span className={styles.title}>{previous.label}</span>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            {next ? (
              <Link className={`${styles.link} ${styles.next}`} href={next.href} rel="next">
                <span className={styles.label}>
                  Next
                  <ArrowRight size={12} aria-hidden="true" />
                </span>
                <span className={styles.title}>{next.label}</span>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
          </nav>
        )}
      </article>
      <SiteFooter />
    </main>
  );
}
