import { ArrowUpRight, BookOpen, Code as Code2, Heart, Users } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";
const PAYPAL_URL = "https://www.paypal.com/paypalme/eldrexbula";

export const metadata = {
  title: "Documentation",
  description: "User guides, help pages, contributor docs, standards, and open source resources for Scripta.",
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    title: "Documentation — Scripta",
    description: "User guides, help pages, contributor docs, standards, and open source resources for Scripta.",
    url: "/docs",
    type: "article",
  },
};

export default function DocsPage() {
  return (
    <InfoLayout
      eyebrow="DOCUMENTATION"
      title="Guides for writers and contributors."
      description="Scripta is a writing tool and an open source project. Start with what you need today."
      source={{
        href: `${REPO_URL}/tree/main/docs`,
        label: "Browse docs on GitHub",
      }}
      previous={{ href: "/help", label: "Help & FAQ" }}
      next={{ href: "/docs/contributing", label: "Contributing to Scripta" }}
    >
      <section>
        <h2><BookOpen size={18} weight="duotone" /> For writers</h2>
        <div className="doc-grid">
          <Link className="doc-card" href="/guide">
            <strong>Using Scripta</strong>
            <span>Short, categorized guides for views, preferences, backups, formatting, images, shortcuts, history, and exports.</span>
          </Link>
          <Link className="doc-card" href="/help">
            <strong>Help &amp; FAQ</strong>
            <span>Common questions about saving, recovery, offline use, storage, alignment, Mermaid, and troubleshooting.</span>
          </Link>
          <Link className="doc-card" href="/guide/writing-and-formatting">
            <strong>Writing &amp; formatting</strong>
            <span>Markdown basics, list tips, text alignment, tables, code, math, and the formatting toolbar.</span>
          </Link>
          <Link className="doc-card" href="/guide/images-and-diagrams">
            <strong>Images &amp; Mermaid diagrams</strong>
            <span>Insert, size, and align images, then customize Mermaid diagrams with safe styling.</span>
          </Link>
          <Link className="doc-card" href="/guide/shortcuts-and-workflows">
            <strong>Shortcuts &amp; workflows</strong>
            <span>Undo/redo, list and quote shortcuts, and faster editing habits.</span>
          </Link>
          <Link className="doc-card" href="/guide/history-and-recovery">
            <strong>History &amp; recovery</strong>
            <span>Compare versions side by side, read editor change notes, and restore or trash drafts safely.</span>
          </Link>
          <Link className="doc-card" href="/guide/exports-and-offline">
            <strong>Exports &amp; offline use</strong>
            <span>Markdown, HTML, Word-compatible .doc, clean print output, and installing for offline writing.</span>
          </Link>
        </div>
      </section>

      <section>
        <h2><Code2 size={18} weight="duotone" /> For contributors</h2>
        <div className="doc-grid">
          <Link className="doc-card" href="/docs/contributing">
            <strong>Contributing</strong>
            <span>Full contribution guide, setup, review process, and docs checklist.</span>
          </Link>
          <Link className="doc-card" href="/docs/architecture">
            <strong>Architecture</strong>
            <span>How Scripta is organized, where data lives, and how previews, images, and changes work.</span>
          </Link>
          <Link className="doc-card" href="/docs/development">
            <strong>Development</strong>
            <span>Node requirements, local scripts, web docs workflow, agent guidance, and deployment.</span>
          </Link>
          <Link className="doc-card" href="/docs/standards">
            <strong>Engineering standards</strong>
            <span>Product principles, maintainability, code comments, SSR and hydration, SEO, accessibility, and security.</span>
          </Link>
          <Link className="doc-card" href="/docs/testing">
            <strong>Testing</strong>
            <span>Automated suite, writing node tests, and manual UI checks.</span>
          </Link>
          <Link className="doc-card" href="/docs/ai-transparency">
            <strong>AI-assisted development</strong>
            <span>How AI tools help with development, what is never shared with them, and disclosure expectations.</span>
          </Link>
          <Link className="doc-card" href="/docs/roadmap">
            <strong>Roadmap and ideas</strong>
            <span>Areas where writers, designers, and developers can help.</span>
          </Link>
          <Link className="doc-card" href="/docs/code-of-conduct">
            <strong>Code of Conduct</strong>
            <span>How we treat each other in issues, reviews, and discussions.</span>
          </Link>
        </div>
      </section>

      <section>
        <h2><Users size={18} weight="duotone" /> Open source and project</h2>
        <p>Scripta is released under the <Link href="/docs/license">MIT License</Link>. Contributions are welcome from writers, editors, designers, translators, and developers. Using the app and sharing what felt awkward is a real contribution; so is fixing a typo in a guide.</p>
        <p>Read the <Link href="/docs/code-of-conduct">Code of Conduct</Link>, the <Link href="/docs/security">Security Policy</Link>, or pick something small from the <Link href="/docs/roadmap">roadmap</Link>. Ask questions or share ideas in <a href={`${REPO_URL}/discussions`} target="_blank" rel="noreferrer">GitHub Discussions</a>. New contributors are welcome, and there is no contribution too small.</p>
        <div className="doc-grid">
          <Link className="doc-card" href="/docs/security">
            <strong>Security policy</strong>
            <span>How to report a vulnerability privately.</span>
          </Link>
          <Link className="doc-card" href="/docs/license">
            <strong>MIT License</strong>
            <span>The license that covers Scripta and its documentation.</span>
          </Link>
          <Link className="doc-card" href="/docs/support">
            <strong>Support</strong>
            <span>Writer help, contributor pointers, and issue reporting.</span>
          </Link>
          <Link className="doc-card" href="/changelog">
            <strong>Changelog</strong>
            <span>What has changed in Scripta, rendered as a web page with a View on GitHub option.</span>
          </Link>
        </div>
        <p>Every document page includes a <strong>View on GitHub</strong> link to its source file, plus Previous and Next links to move through the guides in order. Browse all files in the <a href={`${REPO_URL}`} target="_blank" rel="noreferrer">GitHub repository <ArrowUpRight size={12} aria-hidden="true" /></a>.</p>
      </section>

      <section>
        <h2><Heart size={18} weight="duotone" /> Support Scripta</h2>
        <p>Scripta is free and open source. If it helps your writing, you can support its maintenance through <a href={PAYPAL_URL} target="_blank" rel="noreferrer">PayPal</a>. Support is optional and does not unlock features or change how your writing is stored.</p>
      </section>

      <aside className="guide-note">
        <strong>Keep a backup.</strong> Scripta stores drafts in this browser only. Export important work regularly, especially before clearing site data or changing devices.
      </aside>
    </InfoLayout>
  );
}
