# Development

## Requirements

- Node.js 20.9 or later
- npm

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The editor is available at
`http://localhost:3000/?view=editor`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm test` | Run the Node test suite (`node --test`) |
| `npm run build` | Build the production app |
| `npm start` | Serve the production build |

CI runs `npm test` and `npm run build` on pushes and pull requests to `main`.
CodeQL analysis runs separately.

## Where things live

- `src/app/` — routes, layout, global styles, and shared components.
- `src/app/HomeClient.jsx` — writing desk client component.
- `src/editor/` — editor-side components (toolbar, preview, Mermaid, images,
  change surface, inline change popovers, revision comparison).
- `lib/` — pure logic imported by the app and tests:
  - `local-store.js`, `history.js` — IndexedDB documents/revisions and day
    grouping.
  - `editor-history.js`, `preferences.js` — in-memory editor undo/redo and
    normalized device preferences.
  - `markdown-editing.js`, `markdown-html.js`, `markdown-plugins.js`,
    `inline-changes.js`, `revision-compare.js` — Markdown editing, sanitizing,
    change annotations, and revision comparison.
  - `exports.js` — local export helpers.
- `public/` — icons, manifest, service worker, and static assets.
- `tests/` — Node tests.
- `docs/` — project documentation and rendered doc sources.
- `AGENTS.md` — guidance for coding agents working in this repository.
- `CHANGELOG.md` — user-visible changes.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit together and
[STANDARDS.md](STANDARDS.md) for engineering expectations.

## Agent and AI-assisted workflow

`AGENTS.md` contains Next.js generated reminders plus project expectations.
This repository uses Next.js 16, whose APIs and conventions may differ from
older training data. Before changing App Router code, read the relevant guide in
`node_modules/next/dist/docs/` and follow any upgrade reminders emitted by the
CLI. Do not delete the generated blocks in `AGENTS.md` by hand; let the Next.js
CLI manage them.

See [AI-TRANSPARENCY.md](AI-TRANSPARENCY.md) for what is public about
AI-assisted development, what is never shared with AI tools, and how to disclose
substantial assistance in a pull request.

## Adding or changing web docs

Writer-facing pages are server components under `src/app/`. Each page exports
`metadata` for the title, description, Open Graph fields, and canonical URL and
wraps its content in `InfoLayout`. Pages that render a repository Markdown file
pass a `source` prop so the header includes a **View on GitHub** link. Docs
pages can also pass `previous` and `next` objects to render the Previous/Next
pager at the bottom of the page.

Repository docs are published automatically:

- `src/app/guide/page.jsx` loads the categorized Markdown files in
  `docs/guide/`, shows them grouped on `/guide`, and `src/app/guide/[slug]/page.jsx`
  renders each guide. Frontmatter supplies the title, description, order, and
  group, so adding a Markdown file adds a guide page without editing a slug
  list. Keep detailed writer instructions in those Markdown files instead of
  duplicating them in JSX.
- `src/app/changelog/page.jsx` renders `CHANGELOG.md` at `/changelog`.
- `src/app/docs/[slug]/page.jsx` maps the docs in `DOCS` to routes such as
  `/docs/contributing`, `/docs/architecture`, `/docs/standards`,
  `/docs/ai-transparency`, and `/docs/license`, and passes the ordered pager.
- `src/app/components/DocMarkdown.jsx` converts relative Markdown links to the
  matching website route, or to GitHub when no page exists. It also adds stable
  heading ids so links such as `/guide/history-and-recovery#history` work.

When adding a page or doc:

1. Create `src/app/<route>/page.jsx`, or add an entry to the `DOCS` map in
   `src/app/docs/[slug]/page.jsx`, the matching route in
   `src/app/components/DocMarkdown.jsx`, and the pager order in the docs route.
2. Add a link in `src/app/components/SiteFooter.jsx` and the hub page where it
   belongs.
3. Add the path or slug to `src/app/sitemap.js`.
4. Give the page a unique title, description, canonical path, and Open Graph
   metadata. Do not repeat the brand twice in one title.
5. Keep the tone plain and practical. Docs are readable on the site, keep a
   source link, and should work without client JavaScript.

## Environment and deployment

No environment variables are required. The production build targets Vercel
using the Next.js framework preset and `npm run build`. `vercel.json` clears a
legacy static output-directory override so Vercel uses the Next.js build
output.

The canonical site URL is `https://escripta.vercel.app`, configured in
`src/app/layout.jsx`, `src/app/page.jsx`, and `src/app/sitemap.js`.

## Code guidelines

- Match surrounding style and naming.
- Keep comments short and useful; explain why, non-obvious constraints, or
  tradeoffs, not what the next line already says. Never add AI attribution
  comments inside source files.
- Put reusable logic in `lib/` with tests in `tests/`.
- Avoid new runtime dependencies unless they clearly earn their place.
- Keep server components by default and add `"use client"` only at the
  component boundary that needs browser state or events.
- Do not use browser APIs (`window`, `document`, `localStorage`, `IndexedDB`,
  `navigator`) during server rendering or at module scope in shared components.
  Read stored preferences and device state inside effects and tolerate missing
  storage.
- Keep Markdown sanitization strict. Changes to allowed tags, attributes, URLs,
  or inline CSS need a security reason and a test in `tests/markdown-html.test.js`.
- Keep all writing local. No analytics, accounts, or remote draft storage.
- Run heavy client rendering such as Mermaid away from initial render and keep
  typing responsive, especially during image processing and change diffing.
- Check keyboard use, focus states, semantic HTML, reduced motion, and
  small-screen layouts when changing UI.

See [STANDARDS.md](STANDARDS.md) for the full engineering principles,
maintainability, SSR/hydration, SEO, accessibility, security, and performance
standards.

## Before opening a pull request

```bash
npm test
npm run build
```

Update the relevant file in `docs/guide/`, `src/app/help/page.jsx`, `docs/`, and
`CHANGELOG.md` under `[Unreleased]` when behavior changes. If you used AI
assistance for a substantial part of the change, mention it briefly in the pull
request description and note what you reviewed by hand.
