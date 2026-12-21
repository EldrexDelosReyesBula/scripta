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
          <Link className="doc-card" href="/privacy">
            <strong>Privacy</strong>
            <span>What stays on your device and what the browser requests.</span>
          </Link>
          <Link className="doc-card" href="/terms">
            <strong>Terms of use</strong>
            <span>Practical terms, ownership of your writing, and storage notes.</span>
          </Link>
        </div>
      </section>

      <section>
        <h2><Code2 size={18} weight="duotone" /> For contributors</h2>
        <div className="doc-grid">
          <Link className="doc-card" href="/contributing">
            <strong>Contributing overview</strong>
            <span>Ways to help, local setup, project map, and how to send a change.</span>
          </Link>
          <a className="doc-card" href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}>
            <strong>CONTRIBUTING.md</strong>
            <span>Full contribution guide, code style, review process, and docs checklist.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/blob/main/docs/ARCHITECTURE.md`}>
            <strong>Architecture</strong>
            <span>How Scripta is organized, where data lives, and the design constraints.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/blob/main/docs/DEVELOPMENT.md`}>
            <strong>Development</strong>
            <span>Node requirements, local scripts, web docs, and deployment notes.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/blob/main/docs/TESTING.md`}>
            <strong>Testing</strong>
            <span>Automated suite, adding tests, and manual UI checks.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/blob/main/docs/ROADMAP.md`}>
            <strong>Roadmap and ideas</strong>
            <span>Areas where writers, designers, and developers can help.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/blob/main/CODE_OF_CONDUCT.md`}>
            <strong>Code of Conduct</strong>
            <span>How we treat each other in issues, reviews, and discussions.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/blob/main/SECURITY.md`}>
            <strong>Security policy</strong>
            <span>How to report a vulnerability privately.</span>
          </a>
        </div>
      </section>

      <section>
        <h2><Users size={18} weight="duotone" /> Open source</h2>
        <p>Scripta is released under the <a href={`${REPO_URL}/blob/main/LICENSE`}>MIT License</a>. Contributions are welcome from writers, editors, designers, translators, and developers. Using the app and sharing what felt awkward is a real contribution; so is fixing a typo in a guide.</p>
        <p>Pick something small from the <a href={`${REPO_URL}/blob/main/docs/ROADMAP.md`}>roadmap</a> or the <a href={`${REPO_URL}/issues`}>issue tracker</a>. New contributors are welcome, and there is no contribution too small.</p>
      </section>

      <aside className="guide-note">
        <strong>Keep a backup.</strong> Scripta stores drafts in this browser only. Export important work regularly, especially before clearing site data or changing devices.
      </aside>
    </InfoLayout>
  );
}
