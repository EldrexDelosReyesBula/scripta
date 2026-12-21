import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

export const metadata = {
  title: "Terms — Scripta",
  description: "Practical terms for using the Scripta writing app.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms — Scripta",
    description: "Practical terms for using the Scripta writing app.",
    url: "/terms",
    type: "article",
  },
};

export default function TermsPage() {
  return (
    <InfoLayout
      eyebrow="TERMS"
      title="A few practical terms."
      description="Scripta is a writing tool. You remain responsible for your writing and for keeping your own backups."
    >
      <p className="legal-updated">Last updated: December 21, 2026</p>
      <section>
        <h2>Your work</h2>
        <p>You retain the rights you have in the writing you create. Scripta stores drafts and version history locally in your browser. You are responsible for exporting or backing up work you cannot afford to lose.</p>
      </section>
      <section>
        <h2>Availability and storage</h2>
        <p>Browser storage may be cleared, limited, or removed by your browser, device, or operating system. Offline access depends on a prior successful visit and browser support. Scripta is provided without a guarantee that every browser or export format will work identically.</p>
        <p>Scripta is open source and may change as the project develops. Features, exports, and documentation can be updated, and the <Link href="/changelog">changelog</Link> records notable changes.</p>
      </section>
      <section>
        <h2>External content</h2>
        <p>You are responsible for content and links you add. Remote images and linked websites are governed by their own providers’ terms and privacy practices. Limited HTML is sanitized for safety, but you should still review anything you paste or import.</p>
      </section>
      <section>
        <h2>License and community</h2>
        <p>Scripta is distributed under the project’s <Link href="/docs/license">MIT License</Link>. Contributions are governed by the <Link href="/docs/contributing">contributing guide</Link> and <Link href="/docs/code-of-conduct">Code of Conduct</Link>. See the <Link href="/docs/roadmap">roadmap</Link> for areas where help is welcome.</p>
      </section>
      <section>
        <h2>Related pages</h2>
        <p>Read the <Link href="/privacy">privacy policy</Link>, <Link href="/help">Help &amp; FAQ</Link>, and <Link href="/docs">documentation hub</Link> for how Scripta works and how to report problems.</p>
      </section>
      <section>
        <h2>Changes and contact</h2>
        <p>This notice is practical product information, not legal advice. These terms may change as the project develops; the date above shows the latest update. For questions, use the project’s <a href="https://github.com/EldrexDelosReyesBula/scripta/issues" target="_blank" rel="noreferrer">issue tracker</a> and avoid posting private writing or personal information.</p>
      </section>
    </InfoLayout>
  );
}
