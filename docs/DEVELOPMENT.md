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

## Where things live

- `src/app/` — routes, layout, global styles, and shared components.
- `src/app/HomeClient.jsx` — writing desk client component.
- `src/editor/` — editor-side components (toolbar, preview, images, changes).
- `lib/` — pure logic imported by the app and tests.
- `public/` — icons, manifest, service worker, and static assets.
- `tests/` — Node tests.
- `docs/` — contributor documentation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit together.

## Adding or changing web docs

Writer-facing pages are plain JSX under `src/app/`. Each page exports
`metadata` for the title and canonical URL and wraps its content in
`InfoLayout`. Pages that render a repository Markdown file pass a `source`
prop so the header includes a **View on GitHub** link.

Repository docs are published automatically:

- `src/app/changelog/page.jsx` renders `CHANGELOG.md` at `/changelog`.
- `src/app/docs/[slug]/page.jsx` maps the docs in `DOCS` to routes such as
  `/docs/contributing`, `/docs/architecture`, and `/docs/license`.
- `src/app/components/DocMarkdown.jsx` converts relative Markdown links to the
  matching website route, or to GitHub when no page exists.

When adding a page or doc:

1. Create `src/app/<route>/page.jsx`, or add an entry to the `DOCS` map in
   `src/app/docs/[slug]/page.jsx` and the matching route in
   `src/app/components/DocMarkdown.jsx`.
2. Add a link in `src/app/components/SiteFooter.jsx` and the hub page where it
   belongs.
3. Add the path to `src/app/sitemap.js`.
4. Keep the tone plain and practical. Docs are readable on the site, with
   source links back to GitHub.

## Environment and deployment

No environment variables are required. The production build targets Vercel
using the Next.js framework preset and `npm run build`. `vercel.json` clears a
legacy static output-directory override so Vercel uses the Next.js build
output.

The canonical site URL is `https://escripta.vercel.app`, configured in
`src/app/layout.jsx`, `src/app/page.jsx`, and `src/app/sitemap.js`.

## Code guidelines

- Match surrounding style and naming.
- Keep comments short and useful; explain why, not what.
- Put reusable logic in `lib/` with tests in `tests/`.
- Avoid new runtime dependencies unless they clearly earn their place.
- Keep all writing local. No analytics, accounts, or remote draft storage.
- Check keyboard use, focus states, and small-screen layouts when changing UI.

## Before opening a pull request

```bash
npm test
npm run build
```

Update docs and `CHANGELOG.md` when behavior changes.
