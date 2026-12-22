import Link from "next/link";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

const linkGroups = [
  {
    title: "Writing",
    links: [
      { href: "/?view=editor", label: "Open the desk" },
      { href: "/guide", label: "Markdown guide" },
      { href: "/help", label: "Help & FAQ" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/guide/history-and-recovery#history", label: "Revision history" },
      { href: "/guide/images-and-diagrams", label: "Images & diagrams" },
      { href: "/guide/exports-and-offline#exports", label: "Exporting" },
      { href: "/guide/shortcuts-and-workflows#keyboard-shortcuts", label: "Keyboard shortcuts" },
      { href: "/docs/standards", label: "Engineering standards" },
      { href: "/docs/ai-transparency", label: "AI transparency" },
      { href: "/changelog", label: "Changelog" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/docs", label: "Documentation" },
      { href: "/contributing", label: "Contributing" },
      { href: `${REPO_URL}/discussions`, label: "Discussions", external: true },
      { href: REPO_URL, label: "GitHub", external: true },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/docs/security", label: "Security" },
      { href: "/docs/support", label: "Support" },
      { href: "/docs/license", label: "License" },
      {
        href: "https://www.paypal.com/paypalme/eldrexbula",
        label: "Support via PayPal",
        external: true,
      },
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
              {group.links.map((link) =>
                link.external ? (
                  <a href={link.href} key={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href} key={link.href}>{link.label}</Link>
                ),
              )}
            </div>
          ))}
        </nav>
      </div>
      <div className="site-footer-wordmark" aria-hidden="true">Scripta</div>
      <div className="site-footer-bottom">
        <span>© 2026 Scripta · Open source under the MIT License.</span>
        <span>Local-first by design.</span>
      </div>
    </footer>
  );
}
