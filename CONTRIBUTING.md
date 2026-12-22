# Contributing to Scripta

Thank you for considering a contribution. Scripta is built for writers, and it
gets better when writers, designers, editors, and developers work on it
together. You do not need to be an expert to help.

## Ways to contribute

- **Use Scripta and tell us about it.** Report bugs, awkward wording, or a
  feature that would make drafting easier.
- **Improve the writing.** Guides, help pages, error messages, labels, and
  documentation are part of the product. Clearer words are always welcome.
- **Design and accessibility.** Layout, typography, contrast, keyboard use,
  screen-reader behavior, and mobile details all matter here.
- **Code.** Fix bugs, add small features, improve performance, or add tests.
- **Spread the word.** Share Scripta with a writer who needs a quiet desk.

If you are new to open source, look for issues labelled `good first issue` or
`documentation`. Ask questions in an issue before starting something large so
we can agree on the approach.

## Ground rules

- Be kind and constructive. Read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Keep writing local-first. Scripta must not upload drafts, add tracking, or
  require an account.
- Keep changes focused. A small pull request that solves one problem is easier
  to review and merge than a large mixed one.
- Never include private writing, personal data, or secrets in issues, tests,
  screenshots, or pull requests.

## Development setup

Requirements: **Node.js 20.9 or later** and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm test` | Run the Node test suite |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

More detail lives in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md),
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md),
[docs/STANDARDS.md](docs/STANDARDS.md), and
[docs/TESTING.md](docs/TESTING.md).

Coding agents should also read [AGENTS.md](AGENTS.md). Before changing Next.js
App Router code, check the installed Next.js 16 documentation under
`node_modules/next/dist/docs/`.

## Project map

- `src/app/` — Next.js App Router pages, layout, and shared UI.
- `src/editor/` — Markdown preview, Mermaid diagrams, image tools, formatting
  toolbar, change surface, inline change cards, and revision comparison.
- `lib/` — Pure logic for local storage, history, editor undo/redo,
  preferences, exports, Markdown editing, sanitizing, image helpers, change
  annotations, and revision comparison.
- `tests/` — Node test files using `node --test`.
- `public/` — Icons, manifest, service worker, and static assets.
- `docs/` — Writer guides, contributor docs, standards, transparency, and
  roadmap. Categorized guides in `docs/guide/` render at `/guide` and
  `/guide/[slug]`.
- `src/app/guide`, `/help`, `/docs`, `/contributing` — User-facing web
  documentation. Rendered docs keep a View on GitHub link and Previous/Next
  pager.

## Making a change

1. Open an issue or comment on an existing one for anything larger than a small
   fix. This avoids duplicated work.
2. Fork the repository and create a branch from `main`.
3. Make the change and keep the scope tight.
4. Run `npm test` and `npm run build`.
5. Update docs, help pages, or `CHANGELOG.md` if behavior changes.
6. Open a pull request using the template and explain **why** the change helps.

### Commit messages

Short, plain messages are preferred, for example:

- `fix: keep cursor position after bold`
- `docs: explain image sizing in help`
- `feat: add split view resize shortcut`

### Code style

- Match the surrounding code and naming.
- Write simple comments that explain *why*, not comments that repeat the code.
- Never add AI attribution comments or signatures inside source files.
- Keep pure logic in `lib/` so it can be tested with Node.
- Prefer existing dependencies and patterns over adding new ones.
- Do not add network calls, analytics, AI writing features, or remote writing
  storage.
- Follow [docs/STANDARDS.md](docs/STANDARDS.md) for maintainability,
  server-rendering/hydration, SEO, accessibility, security, and performance
  expectations.

### Using AI assistance

AI tools are welcome as drafting and review helpers, but you remain responsible
for the change. If AI assistance made up a substantial part of your change,
mention it briefly in the pull request and explain what you checked by hand.
Do not paste private manuscripts, personal data, secrets, or security reports
into AI tools. Read [docs/AI-TRANSPARENCY.md](docs/AI-TRANSPARENCY.md) for the
full approach.

## Review process

A maintainer will read your pull request, ask questions if needed, and help get
it ready. Reviews focus on correctness, accessibility, simplicity, and keeping
Scripta pleasant to use. You may be asked to split a large pull request or add
a test; that is normal and not a rejection.

## Documentation and web pages

If you change a user-facing feature, check whether these need an update:

- `docs/guide/*.md` — categorized writer guide sources, rendered at `/guide`
  and `/guide/[slug]`; frontmatter controls title, description, order, and group
- `src/app/guide/page.jsx` and `src/app/guide/[slug]/page.jsx` — guide hub and
  rendered guide pages
- `src/app/help/page.jsx` — help and FAQ accordion
- `src/app/docs/page.jsx` — documentation hub
- `src/app/docs/[slug]/page.jsx` — rendered docs map and Previous/Next pager
  order (add new docs here)
- `src/app/components/DocMarkdown.jsx` — relative link routes and heading ids
- `src/app/changelog/page.jsx` — rendered changelog
- `src/app/contributing/page.jsx` — contributor overview
- `README.md` and files in `docs/`
- `src/app/sitemap.js` — public routes and doc slugs
- `CHANGELOG.md` under `[Unreleased]`

Every rendered docs page keeps its **View on GitHub** link, and docs pages move
through the guides with Previous/Next links plus a link back to Scripta.

## Reporting bugs and security issues

Use the [issue tracker](https://github.com/EldrexDelosReyesBula/scripta/issues)
for normal bugs, accessibility barriers, documentation fixes, and feature
requests. Ask questions or share ideas in
[GitHub Discussions](https://github.com/EldrexDelosReyesBula/scripta/discussions).
For security reports, follow [SECURITY.md](SECURITY.md) instead of opening a
public issue.

## License

By contributing, you agree that your contributions are licensed under the
project's [MIT License](LICENSE).
