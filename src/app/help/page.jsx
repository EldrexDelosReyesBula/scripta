import {
  BookOpen,
  ClockCounterClockwise as History,
  DownloadSimple as Download,
  GearSix,
  Image,
  Question,
  ShieldCheck,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

export const metadata = {
  title: "Help & FAQ — Scripta",
  description: "Answers to common questions about saving, recovery, images, exports, offline use, and storage in Scripta.",
  alternates: {
    canonical: "/help",
  },
  openGraph: {
    title: "Help & FAQ — Scripta",
    description: "Answers to common questions about saving, recovery, images, exports, offline use, and storage in Scripta.",
    url: "/help",
    type: "article",
  },
};

function FaqItem({ question, children }) {
  return (
    <details className="faq-item">
      <summary>{question}</summary>
      <div className="faq-answer">{children}</div>
    </details>
  );
}

export default function HelpPage() {
  return (
    <InfoLayout
      eyebrow="HELP & FAQ"
      title="Answers when you need them."
      description="Short answers to common questions. Choose a question to show its answer. For a guided tour of the editor, read the writer guide."
    >
      <section id="getting-started">
        <h2><BookOpen size={18} weight="duotone" /> Getting started</h2>
        <div className="faq-list">
          <FaqItem question="How do I start writing?">
            <p>Choose <strong>Start writing</strong> or <strong>Continue writing</strong> on the welcome page, then type in the editor. Use the view switcher for Write, Split, or Preview.</p>
          </FaqItem>
          <FaqItem question="Do I need an account?">
            <p>No. Scripta has no sign-up, no cloud sync, and no server copy of your writing.</p>
          </FaqItem>
          <FaqItem question="Where is my writing stored?">
            <p>Documents, revision snapshots, and Trash live in this browser’s IndexedDB for this site. Preferences and editor view choices use local storage.</p>
          </FaqItem>
          <FaqItem question="How do I read the editor guide?">
            <p>Visit the <Link href="/guide">Scripta guide</Link> for a tour of writing, images, diagrams, history, and exports. The <Link href="/docs">documentation hub</Link> links to everything else.</p>
          </FaqItem>
        </div>
      </section>

      <section id="saving">
        <h2><ShieldCheck size={18} weight="duotone" /> Saving and recovery</h2>
        <div className="faq-list">
          <FaqItem question="When does Scripta save?">
            <p>After a short pause in typing, when you change the title and leave the field, and when you press <code>Ctrl</code>/<code>⌘</code> + <code>S</code>. The footer shows a brief save status.</p>
          </FaqItem>
          <FaqItem question="How do I undo a bad edit?">
            <p>Open the history panel from the clock icon, choose an earlier version, and restore it. Restoring adds a new version and keeps the older history.</p>
          </FaqItem>
          <FaqItem question="I deleted a draft by mistake.">
            <p>Open <strong>Trash</strong> in the document list and restore it. Drafts stay in Trash until you permanently delete them.</p>
          </FaqItem>
          <FaqItem question="Can Scripta recover a draft after I clear site data?">
            <p>No. There is no remote backup. Clearing this site’s browser data removes local documents and history. Export important work regularly.</p>
          </FaqItem>
          <FaqItem question="Why did my old draft appear after updating?">
            <p>Scripta can migrate the previous auto-recovery draft and deleted snippets into the new local document store on first run. The original browser data is not deleted by that migration.</p>
          </FaqItem>
        </div>
      </section>

      <section id="writing">
        <h2><GearSix size={18} weight="duotone" /> Writing, images, and diagrams</h2>
        <div className="faq-list">
          <FaqItem question="Can I write without the preview?">
            <p>Yes. Choose <strong>Write</strong> for the editor alone, <strong>Split</strong> for side-by-side, or <strong>Preview</strong> for the rendered view.</p>
          </FaqItem>
          <FaqItem question="How do I add an image?">
            <p>Use the image button in the toolbar, drag an image onto the editor, paste a copied image, or type Markdown image syntax. In the preview, hover or tap an image to change its size and alignment.</p>
          </FaqItem>
          <FaqItem question="Where do local images go?">
            <p>A local image file is embedded in the document and stays on this device. Remote image links are loaded from their host when the preview displays them.</p>
          </FaqItem>
          <FaqItem question="Can I use math and diagrams?">
            <p>Yes. Wrap inline math in single dollar signs, display math in double dollar signs, and use a fenced code block with the language <code>mermaid</code> for diagrams.</p>
          </FaqItem>
          <FaqItem question="Is HTML allowed?">
            <p>Limited HTML is allowed for simple layouts and tables. Scripts, event handlers, iframes, and unsafe URLs are removed.</p>
          </FaqItem>
          <FaqItem question="How do I see what changed?">
            <p>Hover or tap a paragraph in the preview or use the change chip in the editor toolbar. The <strong>Changes</strong> button turns inline change notes on or off.</p>
          </FaqItem>
        </div>
      </section>

      <section id="exports">
        <h2><Download size={18} weight="duotone" /> Exports</h2>
        <div className="faq-list">
          <FaqItem question="Which formats can I export?">
            <p>Markdown, HTML, Word-compatible <code>.doc</code>, and PDF. PDF opens your browser print dialog; choose “Save as PDF.”</p>
          </FaqItem>
          <FaqItem question="Where do exported files go?">
            <p>Your browser downloads them like any other file. Scripta does not upload them.</p>
          </FaqItem>
          <FaqItem question="Do images export with the document?">
            <p>Rendered HTML and Word exports include the markup that is visible in the preview. Remote links still point to their original hosts; local images are embedded as data URLs.</p>
          </FaqItem>
        </div>
      </section>

      <section id="offline">
        <h2><Image size={18} weight="duotone" /> Install, offline use, and storage</h2>
        <div className="faq-list">
          <FaqItem question="Can I install Scripta?">
            <p>On supported browsers, use <strong>Install Scripta</strong> on the welcome page or your browser’s install control. On iPhone or iPad, use Share → Add to Home Screen.</p>
          </FaqItem>
          <FaqItem question="Does it work offline?">
            <p>After a successful first visit, the app shell is cached for offline reopening. Your writing was already local.</p>
          </FaqItem>
          <FaqItem question="Why do I see an offline note?">
            <p>The editor shows an offline pill when the browser reports no connection. Writing stays local either way.</p>
          </FaqItem>
          <FaqItem question="Why does saving fail?">
            <p>Browser storage may be full, disabled, or blocked in private mode. Try a normal window, free space, or export a copy before changing browser settings.</p>
          </FaqItem>
          <FaqItem question="Will my drafts sync to another device?">
            <p>Not automatically. Export from one device and keep the file somewhere safe.</p>
          </FaqItem>
        </div>
      </section>

      <section id="history">
        <h2><History size={18} weight="duotone" /> History and Trash questions</h2>
        <div className="faq-list">
          <FaqItem question="How far back does history go?">
            <p>Every content change creates a revision snapshot. Filter the history panel by Today, 7 days, 30 days, or All.</p>
          </FaqItem>
          <FaqItem question="Does restoring erase newer versions?">
            <p>No. Restoring copies the old text into the current draft and adds a new revision.</p>
          </FaqItem>
          <FaqItem question="What does permanent delete do?">
            <p>From Trash, permanent delete removes the draft and all of its saved revisions from this browser. It cannot be undone.</p>
          </FaqItem>
        </div>
      </section>

      <section id="more-help">
        <h2><Question size={18} weight="duotone" /> Still stuck?</h2>
        <p>Search the <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">issue tracker</a> or open a new issue with steps to reproduce. You can also ask in <a href={`${REPO_URL}/discussions`} target="_blank" rel="noreferrer">GitHub Discussions</a>. Please do not include private manuscript text or personal information.</p>
        <p>Security concerns should follow the <Link href="/docs/security">security policy</Link> instead of a public issue. For more links, see <Link href="/docs/support">Support</Link>.</p>
      </section>

      <aside className="guide-note">
        <strong>Keyboard:</strong> <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd> saves now, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>B</kbd> bolds, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>I</kbd> italicizes, and <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> adds a link.
      </aside>
    </InfoLayout>
  );
}
