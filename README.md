<div align="center">

<img src="public/assets/scripta-logo.svg" alt="Scripta Logo" width="72" height="72" />

# Scripta
### A quiet, local-first place to write.

Write in Markdown. Keep every version. Your work stays in your browser.

</div>

---

Scripta is a writing desk for drafting without friction and revisiting earlier work
when you need it. The interface stays intentionally small: a document list, a
plain Markdown editor, a rendered preview, and an optional history panel.

## What it does

- Saves documents and full text revisions in browser IndexedDB.
- Creates a revision after a short pause in typing; the history view compares
  revisions and highlights additions in green and removals in red.
- Restores an earlier version without overwriting the revision history.
- Imports the previous Scripta auto-recovery draft and deleted-text snippets
  into the new local document store.
- Renders GitHub-flavored Markdown, tables, links, images, and math.
- Exports Markdown, HTML, and Word-compatible `.doc`; print from the browser to
  save a PDF.
- Moves drafts to Trash for recovery before permanent deletion.
- Adapts the writing desk for desktop, tablet, and narrow mobile screens.

Writing is stored on the current browser and device. It is not synced or backed
up automatically; export important work regularly. Browser storage can be
cleared by the user or browser.

An optional MCP bridge for external writing agents is not included yet. A safe
bridge needs to connect to this browser-local store without sending writing to a
remote service.

## Development

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

Vercel uses the Next.js framework and `npm run build` from the repository root.
The deployment config clears a legacy static output-directory override (such as
`dist`) so Vercel can use Next.js's build output. Use Node.js 20.9 or later; no
environment variables are required. Attach `escripta.vercel.app` to the Vercel
project to use the canonical URL and social metadata configured for the app.
Drafts remain in each user's browser; Vercel does not store writing.

Create and verify a production build:

```bash
npm run build
npm start
```

## Stack

- Next.js App Router with React
- IndexedDB for local documents and revision snapshots
- `react-markdown`, GitHub-flavored Markdown, and KaTeX for preview
- Phosphor Duotone icons and a restrained, mascot-colored writing desk

## License

MIT. See [LICENSE](LICENSE).
