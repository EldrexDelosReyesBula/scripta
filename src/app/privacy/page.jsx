import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

export const metadata = {
  title: "Privacy",
  description: "How Scripta stores writing and what leaves your device.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy — Scripta",
    description: "How Scripta stores writing and what leaves your device.",
    url: "/privacy",
    type: "article",
  },
};

export default function PrivacyPage() {
  return (
    <InfoLayout
      eyebrow="PRIVACY"
      title="Your writing stays in your browser."
      description="Scripta is designed around local storage. This page describes what that means in practice."
    >
      <p className="legal-updated">Last updated: December 21, 2026</p>
      <section>
        <h2>Writing and preferences</h2>
        <p>Documents, revision snapshots, and drafts in Trash are stored in IndexedDB for this Scripta site on this browser. Display preferences are stored in local browser storage. The app does not upload manuscript text, create an account, or provide cloud sync. A draft stays in Trash until you restore it or permanently delete it.</p>
        <p>On first use, Scripta can migrate the previous Scripta auto-recovery draft and deleted-text snippets from this browser into IndexedDB. The original browser data is not deleted by that migration.</p>
      </section>
      <section>
        <h2>Network requests</h2>
        <p>The app requests its page and static files from the server hosting Scripta. That host may receive ordinary connection information such as an IP address, browser details, and request time in standard server logs. The service worker caches the app shell and static assets for offline reopening.</p>
        <p>Markdown images are loaded from the URLs you enter when you open Preview. Those image hosts may receive your browser’s request, including an IP address and browser details. Links are not opened automatically.</p>
        <p>Scripta does not include analytics, advertising, or account services, and the project does not receive copies of your drafts.</p>
      </section>
      <section>
        <h2>Exports and sharing</h2>
        <p>Markdown, HTML, Word-compatible, and PDF exports are created locally in your browser. Files download where your browser saves downloads. If you share an exported file or an image link, the people or services you share it with handle it under their own practices.</p>
      </section>
      <section>
        <h2>Storage, deletion, and backups</h2>
        <p>Your local documents can be removed by clearing this site’s browser data or by permanently deleting a draft from Trash. Scripta does not currently have a bulk-delete action or a remote copy to recover from. Export work you want to keep before clearing browser storage or changing devices.</p>
      </section>
      <section>
        <h2>Agents and third-party services</h2>
        <p>An MCP connection for writing agents is not currently included. No agent receives your draft through Scripta. AI assistants are used during development alongside human review, not inside the writing app. See the <Link href="/docs/ai-transparency">AI-assisted development transparency</Link> page for details.</p>
      </section>
      <section>
        <h2>Related pages</h2>
        <p>Read the <Link href="/terms">terms of use</Link> alongside the <Link href="/help">Help &amp; FAQ</Link> and <Link href="/docs/security">Security Policy</Link>. The source for this page is part of the open source project and can be reviewed on GitHub.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>For questions or corrections, use the project’s public <a href="https://github.com/EldrexDelosReyesBula/scripta/issues" target="_blank" rel="noreferrer">issue tracker</a> or <a href="https://github.com/EldrexDelosReyesBula/scripta/discussions" target="_blank" rel="noreferrer">GitHub Discussions</a>. Do not post private writing or personal information there. Report security concerns privately using the <Link href="/docs/security">Security Policy</Link>.</p>
      </section>
      <aside className="guide-note">
        <strong>Local-first reminder:</strong> browser storage is not a backup. Export important drafts regularly.
      </aside>
    </InfoLayout>
  );
}
