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
      <p className="legal-updated">Last updated: December 20, 2026</p>
      <section>
        <h2>Your work</h2>
        <p>You retain the rights you have in the writing you create. Scripta stores drafts and version history locally in your browser. You are responsible for exporting or backing up work you cannot afford to lose.</p>
      </section>
      <section>
        <h2>Availability and storage</h2>
        <p>Browser storage may be cleared, limited, or removed by your browser, device, or operating system. Offline access depends on a prior successful visit and browser support. Scripta is provided without a guarantee that every browser or export format will work identically.</p>
      </section>
      <section>
        <h2>External content</h2>
        <p>You are responsible for content and links you add. Remote images and linked websites are governed by their own providers’ terms and privacy practices.</p>
      </section>
      <section>
        <h2>License and changes</h2>
        <p>Scripta is distributed under the project’s <a href="https://github.com/EldrexDelosReyesBula/scripta/blob/main/LICENSE">MIT License</a>. Features and these terms may change as the project develops. This notice is practical product information, not legal advice.</p>
      </section>
    </InfoLayout>
  );
}
