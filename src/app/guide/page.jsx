import {
  BookOpen,
  Code as Code2,
  DownloadSimple as Download,
  ClockCounterClockwise as History,
  Image,
  ShieldCheck,
  Table as Table2,
  Trash,
} from "@phosphor-icons/react/ssr";
import InfoLayout from "../components/InfoLayout.jsx";

export const metadata = {
  title: "Using Scripta — Guide",
  description: "A short, practical guide to writing, history, and exports in Scripta.",
  alternates: {
    canonical: "/guide",
  },
  openGraph: {
    title: "Using Scripta — Guide",
    description: "A short, practical guide to writing, history, and exports in Scripta.",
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
      <section>
        <h2><BookOpen size={18} weight="duotone" /> Write and preview</h2>
        <p>Choose <strong>Write</strong> to edit plain Markdown or <strong>Preview</strong> to read the rendered document. Your Markdown remains editable text; preview only changes how it is displayed.</p>
      </section>

      <section>
        <h2><Code2 size={18} weight="duotone" /> Markdown basics</h2>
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

      <section>
        <h2><Image size={18} weight="duotone" /> Links and images</h2>
        <p>Links use a label followed by a URL. Images use the same pattern with an exclamation mark and helpful alt text.</p>
        <pre className="guide-code"><code>{`[Visit a website](https://example.com)
![A short image description](https://example.com/image.jpg)`}</code></pre>
        <p>Links do not open automatically. Remote images are requested from their host when you view the preview.</p>
      </section>

      <section>
        <h2><Table2 size={18} weight="duotone" /> Tables, code, and formulas</h2>
        <p>Separate table cells with vertical bars. Use three or more hyphens in the second row to mark the header.</p>
        <pre className="guide-code"><code>{`| Item | Note |
| --- | --- |
| Draft | Saved locally |
| Copy | Export when needed |`}</code></pre>
        <p>Wrap code blocks in three backticks. Use single dollar signs for inline math and double dollar signs for a display formula.</p>
        <pre className="guide-code"><code>{`\`\`\`js
const nextLine = "keep writing";
\`\`\`

Inline: $x^2 + y^2 = z^2$

$$
\\int_0^1 x^2\\,dx = \\frac{1}{3}
$$`}</code></pre>
      </section>

      <section id="history">
        <h2><History size={18} weight="duotone" /> Find or restore an earlier version</h2>
        <p>Changes save to this browser after a short pause in typing. Select the history icon to browse versions from today, the last 7 days, the last 30 days, or all time.</p>
        <p>Versions are grouped by day and can be collapsed. On a phone, swipe the history sheet handle down to close it. Green lines are additions; red lines are removals. Choose a version to compare it with the one before it. Restoring asks for confirmation and adds a new version—it does not erase the history.</p>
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

      <section>
        <h2><ShieldCheck size={18} weight="duotone" /> Install and keep a copy</h2>
        <p>On supported browsers, choose <strong>Install Scripta</strong> from the welcome page or your browser’s install control. On iPhone or iPad, use Share → Add to Home Screen. Scripta caches its app shell for offline reopening after the first visit; your writing remains in this browser’s IndexedDB.</p>
        <p>Browser storage is not a backup. Export important work regularly, especially before clearing site data or changing devices.</p>
      </section>

      <aside className="guide-note">
        <strong>Keyboard:</strong> <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd> saves the current draft immediately.
        Normal typing, Backspace, undo, and selection are never locked.
      </aside>
    </InfoLayout>
  );
}
