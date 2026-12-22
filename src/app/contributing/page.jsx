import {
  BookOpen,
  Bug,
  Code as Code2,
  Heart,
  ShieldCheck,
  Users,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

export const metadata = {
  title: "Contributing",
  description: "Ways to contribute to Scripta: writers, designers, editors, and developers are all welcome.",
  alternates: {
    canonical: "/contributing",
  },
  openGraph: {
    title: "Contributing — Scripta",
    description: "Ways to contribute to Scripta: writers, designers, editors, and developers are all welcome.",
    url: "/contributing",
    type: "article",
  },
};

export default function ContributingPage() {
  return (
    <InfoLayout
      eyebrow="CONTRIBUTING"
      title="Help make Scripta better."
      description="Scripta is open source and built for writers. There is room for writers, editors, designers, translators, and developers."
      source={{
        href: `${REPO_URL}/blob/main/CONTRIBUTING.md`,
        label: "View CONTRIBUTING.md on GitHub",
      }}
      previous={{ href: "/docs", label: "Documentation hub" }}
      next={{ href: "/docs/contributing", label: "Contributing to Scripta" }}
    >
      <section>
        <h2><Heart size={18} weight="duotone" /> Ways to contribute</h2>
        <ul>
          <li><strong>Use Scripta and tell us what felt clumsy.</strong> Real writing feedback is valuable.</li>
          <li><strong>Report bugs.</strong> Include steps to reproduce, your browser, and what you expected.</li>
          <li><strong>Improve the words.</strong> Guides, help pages, error messages, labels, and documentation count.</li>
          <li><strong>Design and accessibility.</strong> Layout, typography, keyboard use, focus states, contrast, and mobile details.</li>
          <li><strong>Code.</strong> Fix a bug, add a focused feature, improve performance, or add tests.</li>
          <li><strong>Share it.</strong> Tell a writer who needs a quiet, local-first place to work.</li>
        </ul>
        <p>New contributors are welcome. Look for <code>good first issue</code> or <code>documentation</code> labels, ask in <a href={`${REPO_URL}/discussions`} target="_blank" rel="noreferrer">GitHub Discussions</a> or an issue before starting something larger.</p>
      </section>

      <section>
        <h2><Code2 size={18} weight="duotone" /> Local setup</h2>
        <p>You need Node.js 20.9 or later and npm.</p>
        <pre className="guide-code"><code>{`npm install
npm run dev      # http://localhost:3000
npm test         # Node test suite
npm run build    # production build`}</code></pre>
        <p>The editor is at <code>http://localhost:3000/?view=editor</code>. The full setup, architecture, testing, and deployment notes live in the <Link href="/docs">documentation hub</Link>, starting with <Link href="/docs/development">Development</Link> and <Link href="/docs/architecture">Architecture</Link>. Each doc includes a View on GitHub option.</p>
      </section>

      <section>
        <h2><Users size={18} weight="duotone" /> Project map</h2>
        <ul>
          <li><code>src/app/</code> — pages, layout, global styles, and shared UI.</li>
          <li><code>src/app/HomeClient.jsx</code> — the writing desk client component.</li>
          <li><code>src/editor/</code> — preview, Mermaid, toolbar, image dialog, change surface, inline change popovers, and revision comparison.</li>
          <li><code>lib/</code> — pure logic for local storage, history, editor undo/redo, preferences, exports, Markdown editing, sanitizing, image helpers, inline changes, and revision comparison.</li>
          <li><code>tests/</code> — Node tests using <code>node --test</code>.</li>
          <li><code>docs/</code> — contributor documentation.</li>
        </ul>
      </section>

      <section>
        <h2><Bug size={18} weight="duotone" /> Sending a change</h2>
        <ol>
          <li>Open an issue or comment on an existing one for anything larger than a small fix.</li>
          <li>Fork the repository and branch from <code>main</code>.</li>
          <li>Keep the change focused and match the surrounding code.</li>
          <li>Run <code>npm test</code> and <code>npm run build</code>.</li>
          <li>Update the guide, help pages, docs, or changelog when behavior changes.</li>
          <li>Open a pull request explaining what changed and why it helps writers.</li>
        </ol>
        <p>Code and documentation expectations live in the <Link href="/docs/standards">engineering standards</Link>. If you use AI assistance for a substantial part of a change, mention it briefly in the pull request and note what you checked by hand; see <Link href="/docs/ai-transparency">AI-assisted development transparency</Link>.</p>
      </section>

      <section>
        <h2><ShieldCheck size={18} weight="duotone" /> Ground rules</h2>
        <ul>
          <li>Be kind and constructive. Read the <Link href="/docs/code-of-conduct">Code of Conduct</Link>.</li>
          <li>Keep Scripta local-first: no accounts, tracking, or remote draft storage.</li>
          <li>Keep comments short and useful; never add AI attribution comments in source files.</li>
          <li>Never include private writing, personal data, or secrets in issues or pull requests.</li>
          <li>Report security problems privately using the <Link href="/docs/security">security policy</Link>.</li>
        </ul>
      </section>

      <section>
        <h2><BookOpen size={18} weight="duotone" /> Read next</h2>
        <div className="doc-grid">
          <Link className="doc-card" href="/docs/contributing">
            <strong>Contributing</strong>
            <span>Full contribution guide, code style, review process, and checklist.</span>
          </Link>
          <Link className="doc-card" href="/docs/architecture">
            <strong>Architecture</strong>
            <span>How the app, storage, preview, and change tracking fit together.</span>
          </Link>
          <Link className="doc-card" href="/docs/development">
            <strong>Development</strong>
            <span>Scripts, web docs updates, agent guidance, and deployment notes.</span>
          </Link>
          <Link className="doc-card" href="/docs/standards">
            <strong>Engineering standards</strong>
            <span>Principles, maintainability, comments, SSR and hydration, SEO, accessibility, and security.</span>
          </Link>
          <Link className="doc-card" href="/docs/testing">
            <strong>Testing</strong>
            <span>Run the suite, add tests, and check UI changes manually.</span>
          </Link>
          <Link className="doc-card" href="/docs/ai-transparency">
            <strong>AI-assisted development</strong>
            <span>How AI tools are used, what is never shared, and how to disclose assistance.</span>
          </Link>
          <Link className="doc-card" href="/docs/roadmap">
            <strong>Roadmap and ideas</strong>
            <span>Places where help is welcome right now.</span>
          </Link>
          <Link className="doc-card" href="/docs/support">
            <strong>Support</strong>
            <span>Where writers and contributors can find help.</span>
          </Link>
          <a className="doc-card" href={`${REPO_URL}/discussions`} target="_blank" rel="noreferrer">
            <strong>GitHub Discussions</strong>
            <span>Ask questions, share ideas, and follow announcements.</span>
          </a>
          <a className="doc-card" href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">
            <strong>Issue tracker</strong>
            <span>Report bugs, request features, or find a good first issue.</span>
          </a>
        </div>
      </section>

      <section>
        <h2><Users size={18} weight="duotone" /> For writers who do not code</h2>
        <p>You are still part of the project. Try the editor, open a documentation issue when a guide is confusing, or send feedback about what helps you keep writing. If you want to write a tip or example for the <Link href="/guide">guide</Link> or <Link href="/help">help pages</Link>, that is a welcome contribution.</p>
      </section>
    </InfoLayout>
  );
}
