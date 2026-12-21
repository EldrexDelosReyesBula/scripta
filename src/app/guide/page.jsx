import {
  ArrowsLeftRight,
  BookOpen,
  Code as Code2,
  Columns,
  DownloadSimple as Download,
  ClockCounterClockwise as History,
  Image,
  ShieldCheck,
  Table as Table2,
  Trash,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

export const metadata = {
  title: "Using Scripta — Guide",
  description: "A practical guide to writing, preview, images, history, and exports in Scripta.",
  alternates: {
    canonical: "/guide",
  },
  openGraph: {
    title: "Using Scripta — Guide",
    description: "A practical guide to writing, preview, images, history, and exports in Scripta.",
    url: "/guide",
    type: "article",
  },
};

export default function GuidePage() {
  return (
    <InfoLayout
      eyebrow="SCRIPTA GUIDE"
      title="A small guide to the desk."
      description="The editor is plain Markdown. Everything else stays out of your way until you need it."
    >
      <section id="write">
        <h2><Columns size={18} weight="duotone" /> Write, split, or preview</h2>
        <p><strong>Write</strong> keeps the Markdown source front and center. <strong>Split</strong> shows the editor and rendered preview side by side. <strong>Preview</strong> shows only the rendered document. Your Markdown remains editable text; preview only changes how it is displayed.</p>
        <p>In Split view, drag the divider to resize the panes. When the divider is focused, the left and right arrow keys adjust it, and Home and End jump to the minimum or maximum width. Scripta remembers your chosen view and split size on this device.</p>
      </section>

      <section id="toolbar">
        <h2><Code2 size={18} weight="duotone" /> Formatting toolbar and shortcuts</h2>
        <p>The toolbar above the editor wraps the selection or inserts a placeholder for common Markdown: bold, italic, heading, link, image, table, code block, quote, bulleted and numbered lists, math block, Mermaid diagram, centered HTML, and divider.</p>
        <pre className="guide-code"><code>{`Bold          Ctrl/⌘ + B
Italic        Ctrl/⌘ + I
Link          Ctrl/⌘ + K
Save now      Ctrl/⌘ + S`}</code></pre>
      </section>

      <section id="markdown">
        <h2><BookOpen size={18} weight="duotone" /> Markdown basics</h2>
        <p>Use hashes for headings, asterisks for emphasis, and backticks for code. Blank lines separate paragraphs and blocks.</p>
        <pre className="guide-code"><code>{`# A main heading
## A smaller heading

A paragraph with **bold**, *italic*, and \`inline code\`.

- A bullet
- Another bullet
1. A numbered step
2. The next step

> A quotation or note`}</code></pre>
      </section>

      <section id="images">
        <h2><Image size={18} weight="duotone" /> Links and images</h2>
        <p>Links use a label followed by a URL. Images use the same pattern with an exclamation mark and helpful alt text.</p>
        <pre className="guide-code"><code>{`[Visit a website](https://example.com)
![A short image description](https://example.com/image.jpg)`}</code></pre>
        <p>Links do not open automatically. Remote images are requested from their host when you view them in the preview.</p>
        <p><strong>Insert images without typing syntax.</strong> Use the image button in the toolbar, paste a copied image into the editor, or drag an image file onto it. You can choose a local file, paste an image URL, and set a width or alignment. Local image files are embedded in the document and stay on your device.</p>
        <p>In the preview, hover or tap an image to adjust its size and alignment. Scripta updates the Markdown source for you. Sized images use a small, safe HTML <code>&lt;img&gt;</code> tag; plain images stay as Markdown.</p>
      </section>

      <section id="diagrams">
        <h2><Table2 size={18} weight="duotone" /> Tables, code, formulas, and diagrams</h2>
        <p>Separate table cells with vertical bars. Use three or more hyphens in the second row to mark the header.</p>
        <pre className="guide-code"><code>{`| Item | Note |
| --- | --- |
| Draft | Saved locally |
| Copy | Export when needed |`}</code></pre>
        <p>Wrap code blocks in three backticks. Use single dollar signs for inline math and double dollar signs for a display formula. For a diagram, add a code block with the language <code>mermaid</code>.</p>
        <pre className="guide-code"><code>{`\`\`\`js
const nextLine = "keep writing";
\`\`\`

Inline: $x^2 + y^2 = z^2$

$$
\\int_0^1 x^2\\,dx = \\frac{1}{3}
$$

\`\`\`mermaid
graph TD
  Idea --> Draft
  Draft --> Refine
\`\`\``}</code></pre>
        <p>Limited HTML is allowed for simple layouts such as centered blocks and tables. Scripts, event handlers, iframes, and unsafe URLs are stripped before display.</p>
      </section>

      <section id="changes">
        <h2><ArrowsLeftRight size={18} weight="duotone" /> See what changed</h2>
        <p>Hover or tap a rendered paragraph in the preview to see when it last changed and which words were added or removed. Additions are shown in green and removals in red.</p>
        <p>In the editor, the change chip beside the toolbar shows the status of the paragraph at your cursor. Line up to the paragraph to reveal the same word-level card. Use the Changes button in the editor toolbar to show or hide these annotations; the choice is remembered on this device.</p>
        <p>Unsaved edits are compared with the latest saved revision, so you can see what you have changed before autosave catches up.</p>
      </section>

      <section id="history">
        <h2><History size={18} weight="duotone" /> Find or restore an earlier version</h2>
        <p>Changes save to this browser after a short pause in typing, and again when you press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd>. Select the history icon to browse versions from today, the last 7 days, the last 30 days, or all time.</p>
        <p>Versions are grouped by day and can be collapsed. On a phone, swipe the history sheet handle down to close it. Choose a version to compare it with the one before it. Restoring asks for confirmation and adds a new version — it does not erase the history.</p>
      </section>

      <section id="trash">
        <h2><Trash size={18} weight="duotone" /> Delete and restore drafts</h2>
        <p>Move a draft to Trash from its document row. It and its saved history remain on this device until you restore it or permanently delete it from Trash. Permanent deletion removes every saved version and cannot be undone.</p>
      </section>

      <section id="exports">
        <h2><Download size={18} weight="duotone" /> Export your work</h2>
        <ul>
          <li><strong>Markdown</strong> keeps the original editable source.</li>
          <li><strong>HTML</strong> exports a standalone, readable page.</li>
          <li><strong>Word</strong> exports a Word-compatible <code>.doc</code> file.</li>
          <li><strong>PDF</strong> opens the browser print dialog; select “Save as PDF.”</li>
        </ul>
      </section>

      <section id="offline">
        <h2><ShieldCheck size={18} weight="duotone" /> Install and keep a copy</h2>
        <p>On supported browsers, choose <strong>Install Scripta</strong> from the welcome page or your browser’s install control. On iPhone or iPad, use Share → Add to Home Screen. After the first visit, Scripta caches its app shell for offline reopening; your writing remains in this browser’s IndexedDB.</p>
        <p>Browser storage is not a backup. Export important work regularly, especially before clearing site data or changing devices.</p>
      </section>

      <aside className="guide-note">
        <strong>Need more help?</strong> Visit the <Link href="/help">Help & FAQ</Link>, browse the <Link href="/docs">documentation hub</Link>, or read the <Link href="/contributing">contributing guide</Link>. Normal typing, Backspace, undo, and selection are never locked.
      </aside>
    </InfoLayout>
  );
}
