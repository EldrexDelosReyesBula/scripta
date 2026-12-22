import {
  BookOpen,
  ClockCounterClockwise as History,
  DownloadSimple as Download,
  Graph,
  Heart,
  Image,
  Lightning,
  Question,
  ShieldCheck,
  TextAlignCenter,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";
const PAYPAL_URL = "https://www.paypal.com/paypalme/eldrexbula";

export const metadata = {
  title: "Help & FAQ",
  description: "Answers to common questions about saving, recovery, alignment, Mermaid diagrams, images, shortcuts, exports, offline use, and storage in Scripta.",
  alternates: {
    canonical: "/help",
  },
  openGraph: {
    title: "Help & FAQ — Scripta",
    description: "Answers to common questions about saving, recovery, alignment, Mermaid diagrams, images, shortcuts, exports, offline use, and storage in Scripta.",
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
      previous={{ href: "/guide", label: "Using Scripta — Guide" }}
      next={{ href: "/docs", label: "Documentation hub" }}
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
            <p>Visit the <Link href="/guide">Scripta guide</Link> for a tour of writing, preferences, alignment, Mermaid diagrams, images, shortcuts, history, and exports. The <Link href="/docs">documentation hub</Link> links to everything else.</p>
          </FaqItem>
          <FaqItem question="Does Scripta use AI on my writing?">
            <p>No. Scripta does not call an AI model, generate text, or send drafts anywhere. AI assistants are used during development alongside human review; read the <Link href="/docs/ai-transparency">AI-assisted development transparency</Link> page for details.</p>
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
            <p>Use <code>Ctrl</code>/<code>⌘</code> + <code>Z</code> or the toolbar Undo button to reverse recent edits in the current session. For a larger change, open the history panel from the clock icon, choose an earlier version, compare it, and restore it. Restoring adds a new version and keeps the older history.</p>
          </FaqItem>
          <FaqItem question="How do I compare a saved version with my current draft?">
            <p>Open <strong>History</strong>, select a version to see its full date and time and line-level changes from the previous version, then choose <strong>Compare with current</strong>. The side-by-side dialog shows changed blocks and word and line counts before you restore.</p>
          </FaqItem>
          <FaqItem question="I deleted a draft by mistake.">
            <p>Open <strong>Trash</strong> in the document list and restore it. Drafts stay in Trash until you permanently delete them.</p>
          </FaqItem>
          <FaqItem question="Can Scripta recover a draft after I clear site data?">
            <p>Not automatically. There is no remote copy, and clearing this site’s browser data removes local documents and history. Download a backup from <strong>Preferences → Backup and restore</strong> and import it later to restore your drafts, Trash, saved versions, and preferences.</p>
          </FaqItem>
          <FaqItem question="How do I back up or move all my Scripta data?">
            <p>Open <strong>Preferences → Backup and restore</strong> and choose <strong>Download .sc backup</strong> for the standard Scripta container. It contains all drafts, trashed drafts, revision history, and preferences, with optional gzip compression and a CRC32 integrity check; a plain <code>.json</code> download is also available for integrations and inspection. On this or another device, choose <strong>Import backup</strong> in Preferences to restore either format. Imported drafts are added, matching draft IDs are replaced by the backup copy, and existing unrelated drafts stay put.</p>
          </FaqItem>
          <FaqItem question="Why did my old draft appear after updating?">
            <p>Scripta can migrate the previous auto-recovery draft and deleted snippets into the new local document store on first run. The original browser data is not deleted by that migration.</p>
          </FaqItem>
        </div>
      </section>

      <section id="writing">
        <h2><TextAlignCenter size={18} weight="duotone" /> Writing, images, and diagrams</h2>
        <div className="faq-list">
          <FaqItem question="Can I write without the preview?">
            <p>Yes. Plain prose starts in a simpler plain-writing view with the formatting toolbar hidden. Detected Markdown reveals <strong>Write</strong> for the editor alone, <strong>Split</strong> for side-by-side, or <strong>Preview</strong> for the rendered view. Use <strong>Formatting</strong> to show or hide the toolbar, or <strong>Markdown tools</strong> in a plain document to reveal the Markdown view controls.</p>
          </FaqItem>
          <FaqItem question="How do I add an image?">
            <p>Use the image button in the toolbar, drag an image onto the editor, paste a copied image, or type Markdown image syntax. Local files are embedded in the document up to 8 MB; large pasted or embedded images are resized and re-encoded asynchronously to keep typing responsive. In the preview, hover or tap an image to change its size and alignment. In the editor, image source is covered by a compact <code>[image]</code> pill that opens a preview panel; SVG images and inline <code>&lt;svg&gt;</code> blocks use a <code>[svg]</code> pill with read-only code, and very long source lines scroll horizontally instead of filling the pane.</p>
          </FaqItem>
          <FaqItem question="Where do local images go?">
            <p>A local image file is embedded in the document as a data URL and stays on this device. Remote image links are loaded from their host when the preview displays them.</p>
          </FaqItem>
          <FaqItem question="How do I use math, code blocks, and diagrams?">
            <p>Wrap inline math in single dollar signs, display math in double dollar signs, and use a fenced code block with the language <code>mermaid</code> for diagrams. Diagrams render on the client and follow the light or dark theme; choose <strong>Expand</strong> for a larger view with zoom, Fit, and 100% controls. On touch screens, pinch to zoom and pan with one finger. Large diagrams also use a scrollable canvas. Code blocks show their language label and a <strong>Copy</strong> action; blocks longer than ten wrapped lines start folded in the preview, with <strong>Show all</strong> and <strong>Show less</strong> to toggle them.</p>
          </FaqItem>
          <FaqItem question="How do I align text or center a paragraph?">
            <p>Normal Markdown text is left-aligned. Open the toolbar <strong>More</strong> menu and choose <strong>Center text (HTML)</strong> to wrap the selection in <code>&lt;div align=&quot;center&quot;&gt;</code>. For right or justified alignment, wrap the block in <code>&lt;div align=&quot;right&quot;&gt;</code> or <code>&lt;p style=&quot;text-align: justify&quot;&gt;</code>. Table columns use <code>:---</code>, <code>:---:</code>, and <code>---:</code> in the separator row, and images have alignment controls in the preview. See <Link href="/guide/writing-and-formatting#text-alignment">text alignment in the guide</Link> for examples.</p>
          </FaqItem>
          <FaqItem question="How do I customize a Mermaid diagram?">
            <p>Use Mermaid’s own syntax inside the fenced block: choose a direction such as <code>flowchart LR</code>, group nodes with <code>subgraph</code>, style nodes with <code>classDef</code> and <code>class</code>, or use <code>style</code> and <code>linkStyle</code>. Other diagram types such as <code>sequenceDiagram</code>, <code>classDiagram</code>, and <code>stateDiagram-v2</code> work too. Scripta follows the page theme and uses strict security with SVG text labels; it has no separate diagram settings screen. Active content and scripts are blocked, and a parse error shows the message with the original code so you can fix it. See <Link href="/guide/images-and-diagrams#mermaid-diagrams">Mermaid customization</Link> for examples.</p>
          </FaqItem>
          <FaqItem question="How do I format lists or quotes faster?">
            <p>Select lines and press <code>Ctrl</code>/<code>⌘</code> + <code>Shift</code> + <code>8</code> for a bulleted list, <code>7</code> for a numbered list, or <code>9</code> for a quote. The toolbar buttons toggle the same prefixes. Keep one blank line before and after a list, use the same marker for neighboring bullets, and indent nested items. See <Link href="/guide/writing-and-formatting#bullet-and-list-tips">bullet and list tips</Link>.</p>
          </FaqItem>
          <FaqItem question="Is HTML allowed?">
            <p>Limited HTML is allowed for simple layouts, alignment, tables, figures, details, highlights, and semantic text. Safe layout and typography styles are filtered, and callouts use <code>&gt; [!NOTE]</code>, <code>[!TIP]</code>, <code>[!IMPORTANT]</code>, <code>[!WARNING]</code>, or <code>[!CAUTION]</code> blockquotes. Scripts, event handlers, iframes, forms, unsafe URLs, and unsafe inline styles are removed. Local validated <code>data:image</code> URLs are allowed for embedded images, and safe inline SVG blocks render as images.</p>
          </FaqItem>
          <FaqItem question="How do I see what changed?">
            <p>Hover or tap changed text in the editor to see when it last changed and which words were added or removed. Additions are green and removals are red. Inline change notes stay in the editor; the preview shows only the rendered document. Turn these notes on or off in <strong>Preferences → Writing aids → Inline change notes</strong>. Unsaved edits are compared with your latest saved revision.</p>
          </FaqItem>
          <FaqItem question="How do inline Markdown corrections work?">
            <p>When Scripta spots common Markdown mistakes such as a heading without a space, an unclosed code fence, unbalanced bold markers, or a link missing its closing parenthesis, it underlines the text in the editor. Select the underline to see the line number, what is wrong, and a safe quick fix when one is available. Syntax inside fenced and inline code is left alone.</p>
          </FaqItem>
          <FaqItem question="How do links render?">
            <p>Inline links are styled for reading. External links open in a new tab with <code>noopener noreferrer</code>, and a link on its own line becomes a compact card with its label, domain, and path. All link styling is computed locally from the URL, with no remote metadata, favicon, or preview requests.</p>
          </FaqItem>
          <FaqItem question="What is a what-if draft?">
            <p>Select <strong>What if?</strong> above the editor or press <code>Ctrl</code>/<code>⌘</code> + <code>Alt</code> + <code>W</code> to start an alternate draft without changing your current one. The what-if copy keeps its own undo history. Use <strong>Compare</strong> to see both drafts with a focused word diff, then <strong>Apply</strong> to replace the current draft as an undoable edit or <strong>Discard</strong> to keep your original untouched.</p>
          </FaqItem>
          <FaqItem question="Can I change how the editor looks?">
            <p>Open <strong>Preferences</strong> from the gear icon to choose System, Light, or Dark theme, adjust writing size from 16 to 24 px, toggle inline change notes, turn on higher contrast, roomier reading, or reduced motion, and download or import a full backup. Choices stay on this device.</p>
          </FaqItem>
        </div>
      </section>

      <section id="shortcuts">
        <h2><Lightning size={18} weight="duotone" /> Keyboard shortcuts</h2>
        <p>Toolbar buttons show their shortcuts in tooltips. Inside the editor:</p>
        <ul>
          <li><code>Ctrl</code>/<code>⌘</code> + <code>B</code> — bold; <code>I</code> — italic; <code>K</code> — link.</li>
          <li><code>Ctrl</code>/<code>⌘</code> + <code>S</code> — save now.</li>
          <li><code>Ctrl</code>/<code>⌘</code> + <code>Alt</code> + <code>W</code> — start or compare a what-if draft.</li>
          <li><code>Ctrl</code>/<code>⌘</code> + <code>Z</code> — undo; add <code>Shift</code> or use <code>Ctrl</code>/<code>⌘</code> + <code>Y</code> — redo.</li>
          <li><code>Ctrl</code>/<code>⌘</code> + <code>Shift</code> + <code>7</code>, <code>8</code>, <code>9</code> — numbered list, bulleted list, quote.</li>
          <li><code>Escape</code> closes the More menu, history panel, dialogs, and popovers.</li>
          <li>With the Split view divider focused, arrow keys resize and Home/End jump to the narrowest or widest pane.</li>
        </ul>
        <p>The full shortcut table and workflow tips live in the <Link href="/guide/shortcuts-and-workflows#keyboard-shortcuts">guide</Link>.</p>
      </section>

      <section id="exports">
        <h2><Download size={18} weight="duotone" /> Exports</h2>
        <div className="faq-list">
          <FaqItem question="Which formats can I export?">
            <p>Markdown, HTML, Word-compatible <code>.doc</code>, and PDF. PDF opens your browser print dialog; choose “Save as PDF.” Print styles include only the document content, including diagrams once they have rendered.</p>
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
            <p>Not automatically. Download a backup from <strong>Preferences → Backup and restore</strong> on one device, then import it in Preferences on the other. Document exports are also useful for individual copies, but only the backup includes Trash, revision history, and preferences.</p>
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

      <section id="project">
        <h2><BookOpen size={18} weight="duotone" /> Project, transparency, and support</h2>
        <div className="faq-list">
          <FaqItem question="How is Scripta maintained and documented?">
            <p>Scripta is open source under the MIT License. Engineering principles, code comment expectations, server-rendering and SEO rules, accessibility, security, and review checks are published in <Link href="/docs/standards">Engineering Standards</Link>. Contributors can start with <Link href="/docs/contributing">Contributing</Link>.</p>
          </FaqItem>
          <FaqItem question="How does Scripta use AI during development?">
            <p>AI assistants help draft code, tests, and documentation alongside human review. The app itself has no AI features and does not send your writing anywhere. Read <Link href="/docs/ai-transparency">AI-assisted development transparency</Link> for what is shared, how work is reviewed, and how contributions are disclosed.</p>
          </FaqItem>
        </div>
      </section>

      <section id="support">
        <h2><Heart size={18} weight="duotone" /> Support Scripta</h2>
        <p>Scripta is free and open source. If it helps your writing, you can support its maintenance through <a href={PAYPAL_URL} target="_blank" rel="noreferrer">PayPal</a>. Support is optional and does not unlock features or change how your writing is stored.</p>
      </section>

      <section id="more-help">
        <h2><Graph size={18} weight="duotone" /> Still stuck?</h2>
        <p>Search the <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">issue tracker</a> or open a new issue with steps to reproduce. You can also ask in <a href={`${REPO_URL}/discussions`} target="_blank" rel="noreferrer">GitHub Discussions</a>. Please do not include private manuscript text or personal information.</p>
        <p>Security concerns should follow the <Link href="/docs/security">security policy</Link> instead of a public issue. For more links, see <Link href="/docs/support">Support</Link> or the <Link href="/guide">writer guide</Link>.</p>
      </section>

      <aside className="guide-note">
        <strong>Keyboard:</strong> <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd> saves now, <kbd>B</kbd> bolds, <kbd>I</kbd> italicizes, <kbd>K</kbd> adds a link, <kbd>Z</kbd> undoes, and <kbd>Shift</kbd> + <kbd>Z</kbd> redoes. <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>7</kbd>/<kbd>8</kbd>/<kbd>9</kbd> format numbered lists, bullets, and quotes.
      </aside>
    </InfoLayout>
  );
}
