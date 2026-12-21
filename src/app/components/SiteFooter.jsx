import Link from "next/link";

const linkGroups = [
  {
    title: "Writing",
    links: [
      { href: "/?view=editor", label: "Open the desk" },
      { href: "/guide", label: "Markdown guide" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/guide#history", label: "Revision history" },
      { href: "/guide#trash", label: "Trash and recovery" },
      { href: "/guide#exports", label: "Exporting" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-top">
        <div className="site-footer-about">
          <Link className="site-footer-brand" href="/?view=landing" aria-label="Scripta home">
            <img src="/icons/scripta-192.png" alt="" />
            <span>Scripta</span>
          </Link>
          <p>A calm Markdown desk with autosave and a history you can return to. Your drafts stay in this browser.</p>
        </div>
        <nav className="site-footer-groups" aria-label="Footer navigation">
          {linkGroups.map((group) => (
            <div className="site-footer-group" key={group.title}>
              <h2>{group.title}</h2>
              {group.links.map((link) => (
                <Link href={link.href} key={link.href}>{link.label}</Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
      <div className="site-footer-wordmark" aria-hidden="true">Scripta</div>
      <div className="site-footer-bottom">
        <span>© 2026 Scripta · Made for writing.</span>
        <span>Local-first by design.</span>
      </div>
    </footer>
  );
}
