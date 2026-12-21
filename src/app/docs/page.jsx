import { BookOpen, Code as Code2, Users } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

export const metadata = {
  title: "Documentation — Scripta",
  description: "User guides, help pages, contributor docs, and open source resources for Scripta.",
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    title: "Documentation — Scripta",
    description: "User guides, help pages, contributor docs, and open source resources for Scripta.",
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
    >
      <section>
        <h2><BookOpen size={18} weight="duotone" /> For writers</h2>
        <div className="doc-grid">
          <Link className="doc-card" href="/guide">
            <strong>Using Scripta</strong>
            <span>Writing, split view, preview, images, diagrams, changes, history, Trash, and exports.</span>
          </Link>
          <Link className="doc-card" href="/help">
            <strong>Help &amp; FAQ</strong>
            <span>Common questions about saving, recovery, offline use, storage, and troubleshooting.</span>
          </Link>
          <Link className="doc-card" href="/guide#history">
            <strong>Revision history</strong>
            <span>Compare versions, read change notes, and restore earlier drafts safely.</span>
          </Link>
          <Link className="doc-card" href="/guide#exports">
            <strong>Exporting your work</strong>
            <span>Markdown, HTML, Word-compatible .doc, and PDF through print.</span>
          </Link>
          <Link className="doc-card" href="/changelog">
            <strong>Changelog</strong>
            <span>What has changed in Scripta, rendered as a web page with a View on GitHub option.</span>
          </Link>
          <Link className="doc-card" href="/contributing">
            <strong>Contributing overview</strong>
            <span>Ways to help, local setup, project map, and how to send a change.</span>
          </Link>
        </div>
      </section>

      <section>
        <h2><Code2 size={18} weight="duotone" /> For contributors</h2>
        <div className="doc-grid">
          <Link className="doc-card" href="/docs/contributing">
            <strong>Contributing</strong>
            <span>Full contribution guide, code style, review process, and docs checklist.</span>
          </Link>
          <Link className="doc-card" href="/docs/architecture">
            <strong>Architecture</strong>
            <span>How Scripta is organized, where data lives, and the design constraints.</span>
          </Link>
          <Link className="doc-card" href="/docs/development">
            <strong>Development</strong>
            <span>Node requirements, local scripts, web docs, and deployment notes.</span>
          </Link>
          <Link className="doc-card" href="/docs/testing">
            <strong>Testing</strong>
            <span>Automated suite, adding tests, and manual UI checks.</span>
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
        <h2><Users size={18} weight="duotone" /> Open source</h2>
        <p>Scripta is released under the <Link href="/docs/license">MIT License</Link>. Contributions are welcome from writers, editors, designers, translators, and developers. Using the app and sharing what felt awkward is a real contribution; so is fixing a typo in a guide.</p>
        <p>Read the <Link href="/docs/code-of-conduct">Code of Conduct</Link>, the <Link href="/docs/security">Security Policy</Link>, or pick something small from the <Link href="/docs/roadmap">roadmap</Link>. Ask questions or share ideas in <a href={`${REPO_URL}/discussions`} target="_blank" rel="noreferrer">GitHub Discussions</a>. New contributors are welcome, and there is no contribution too small.</p>
        <div className="doc-grid">
          <Link className="doc-card" href="/docs/code-of-conduct">
            <strong>Code of Conduct</strong>
            <span>How we treat each other in issues, reviews, and discussions.</span>
          </Link>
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
        </div>
        <p>Every document page includes a <strong>View on GitHub</strong> link to its source file. Browse all files in the <a href={`${REPO_URL}`} target="_blank" rel="noreferrer">GitHub repository ↗</a>.</p>
      </section>

      <aside className="guide-note">
        <strong>Keep a backup.</strong> Scripta stores drafts in this browser only. Export important work regularly, especially before clearing site data or changing devices.
      </aside>
    </InfoLayout>
  );
}
