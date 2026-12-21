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

export default function HelpPage() {
  return (
    <InfoLayout
      eyebrow="HELP & FAQ"
      title="Answers when you need them."
      description="Short answers to common questions. For a guided tour of the editor, read the writer guide."
    >
      <section id="getting-started">
        <h2><BookOpen size={18} weight="duotone" /> Getting started</h2>
        <ul>
          <li><strong>How do I start writing?</strong> Choose <strong>Start writing</strong> or <strong>Continue writing</strong> on the welcome page, then type in the editor. Use the view switcher for Write, Split, or Preview.</li>
          <li><strong>Do I need an account?</strong> No. Scripta has no sign-up, no cloud sync, and no server copy of your writing.</li>
          <li><strong>Where is my writing stored?</strong> Documents, revision snapshots, and Trash live in this browser’s IndexedDB for this site. Preferences and editor view choices use local storage.</li>
          <li><strong>How do I read the editor guide?</strong> Visit the <Link href="/guide">Scripta guide</Link>.</li>
        </ul>
      </section>

      <section id="saving">
        <h2><ShieldCheck size={18} weight="duotone" /> Saving and recovery</h2>
        <ul>
          <li><strong>When does Scripta save?</strong> After a short pause in typing, when you change the title and leave the field, and when you press <code>Ctrl</code>/<code>⌘</code> + <code>S</code>. The footer shows a brief save status.</li>
          <li><strong>How do I undo a bad edit?</strong> Open the history panel from the clock icon, choose an earlier version, and restore it. Restoring adds a new version and keeps the older history.</li>
          <li><strong>I deleted a draft by mistake.</strong> Open <strong>Trash</strong> in the document list and restore it. Drafts stay in Trash until you permanently delete them.</li>
          <li><strong>Can Scripta recover a draft after I clear site data?</strong> No. There is no remote backup. Clearing this site’s browser data removes local documents and history. Export important work regularly.</li>
          <li><strong>Why did my old draft appear after updating?</strong> Scripta can migrate the previous auto-recovery draft and deleted snippets into the new local document store on first run. The original browser data is not deleted by that migration.</li>
        </ul>
      </section>

      <section id="writing">
        <h2><GearSix size={18} weight="duotone" /> Writing, images, and diagrams</h2>
        <ul>
          <li><strong>Can I write without the preview?</strong> Yes. Choose <strong>Write</strong> for the editor alone, <strong>Split</strong> for side-by-side, or <strong>Preview</strong> for the rendered view.</li>
          <li><strong>How do I add an image?</strong> Use the image button in the toolbar, drag an image onto the editor, paste a copied image, or type Markdown image syntax. In the preview, hover or tap an image to change its size and alignment.</li>
          <li><strong>Where do local images go?</strong> A local image file is embedded in the document and stays on this device. Remote image links are loaded from their host when the preview displays them.</li>
          <li><strong>Can I use math and diagrams?</strong> Yes. Wrap inline math in single dollar signs, display math in double dollar signs, and use a fenced code block with the language <code>mermaid</code> for diagrams.</li>
          <li><strong>Is HTML allowed?</strong> Limited HTML is allowed for simple layouts and tables. Scripts, event handlers, iframes, and unsafe URLs are removed.</li>
          <li><strong>How do I see what changed?</strong> Hover a paragraph in the preview or use the change chip in the editor toolbar. The <strong>Changes</strong> button turns inline change notes on or off.</li>
        </ul>
      </section>

      <section id="exports">
        <h2><Download size={18} weight="duotone" /> Exports</h2>
        <ul>
          <li><strong>Which formats can I export?</strong> Markdown, HTML, Word-compatible <code>.doc</code>, and PDF. PDF opens your browser print dialog; choose “Save as PDF.”</li>
          <li><strong>Where do exported files go?</strong> Your browser downloads them like any other file. Scripta does not upload them.</li>
          <li><strong>Do images export with the document?</strong> Rendered HTML and Word exports include the markup that is visible in the preview. Remote links still point to their original hosts; local images are embedded as data URLs.</li>
        </ul>
      </section>

      <section id="offline">
        <h2><Image size={18} weight="duotone" /> Install, offline use, and storage</h2>
        <ul>
          <li><strong>Can I install Scripta?</strong> On supported browsers, use <strong>Install Scripta</strong> on the welcome page or your browser’s install control. On iPhone or iPad, use Share → Add to Home Screen.</li>
          <li><strong>Does it work offline?</strong> After a successful first visit, the app shell is cached for offline reopening. Your writing was already local.</li>
          <li><strong>Why do I see an offline note?</strong> The editor shows an offline pill when the browser reports no connection. Writing stays local either way.</li>
          <li><strong>Why does saving fail?</strong> Browser storage may be full, disabled, or blocked in private mode. Try a normal window, free space, or export a copy before changing browser settings.</li>
          <li><strong>Will my drafts sync to another device?</strong> Not automatically. Export from one device and keep the file somewhere safe.</li>
        </ul>
      </section>

      <section id="history">
        <h2><History size={18} weight="duotone" /> History and Trash questions</h2>
        <ul>
          <li><strong>How far back does history go?</strong> Every content change creates a revision snapshot. Filter the history panel by Today, 7 days, 30 days, or All.</li>
          <li><strong>Does restoring erase newer versions?</strong> No. Restoring copies the old text into the current draft and adds a new revision.</li>
          <li><strong>What does permanent delete do?</strong> From Trash, permanent delete removes the draft and all of its saved revisions from this browser. It cannot be undone.</li>
        </ul>
      </section>

      <section id="more-help">
        <h2><Question size={18} weight="duotone" /> Still stuck?</h2>
        <p>Search the <a href={`${REPO_URL}/issues`}>issue tracker</a> or open a new issue with steps to reproduce. Please do not include private manuscript text or personal information.</p>
        <p>Security concerns should follow the <a href={`${REPO_URL}/blob/main/SECURITY.md`}>security policy</a> instead of a public issue.</p>
      </section>

      <aside className="guide-note">
        <strong>Keyboard:</strong> <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd> saves now, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>B</kbd> bolds, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>I</kbd> italicizes, and <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> adds a link.
      </aside>
    </InfoLayout>
  );
}
