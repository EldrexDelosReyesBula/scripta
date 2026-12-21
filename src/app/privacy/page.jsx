import InfoLayout from "../components/InfoLayout.jsx";

export const metadata = {
  title: "Privacy — Scripta",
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
      <p className="legal-updated">Last updated: December 20, 2026</p>
      <section>
        <h2>Writing and preferences</h2>
        <p>Documents, revision snapshots, and drafts in Trash are stored in IndexedDB for this Scripta site on this browser. Display preferences are stored in local browser storage. The app does not upload manuscript text, create an account, or provide cloud sync. A draft stays in Trash until you restore it or permanently delete it.</p>
        <p>On first use, Scripta can migrate the previous Scripta auto-recovery draft and deleted-text snippets from this browser into IndexedDB. The original browser data is not deleted by that migration.</p>
      </section>
      <section>
        <h2>Network requests</h2>
        <p>The app requests its page and static files from the server hosting Scripta. That host may receive ordinary connection information such as an IP address and request time. The service worker caches the app shell and static assets for offline reopening.</p>
        <p>Markdown images are loaded from the URLs you enter when you open Preview. Those image hosts may receive your browser’s request. Links are not opened automatically.</p>
      </section>
      <section>
        <h2>Storage and deletion</h2>
        <p>Your local documents can be removed by clearing this site’s browser data. Scripta does not currently have a bulk-delete action or a remote copy to recover from. Export work you want to keep before clearing browser storage.</p>
      </section>
      <section>
        <h2>Agents and third-party services</h2>
        <p>An MCP connection for writing agents is not currently included. No agent receives your draft through Scripta.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>For questions or corrections, use the project’s public <a href="https://github.com/EldrexDelosReyesBula/scripta/issues">issue tracker</a>. Do not post private writing or personal information there.</p>
      </section>
    </InfoLayout>
  );
}
