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
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and
[docs/TESTING.md](docs/TESTING.md).

## Project map

- `src/app/` — Next.js App Router pages, layout, and shared UI.
- `src/editor/` — Markdown preview, image tools, formatting toolbar, and inline change UI.
- `lib/` — Pure logic for local storage, history, exports, Markdown editing, sanitizing, and change annotations.
- `tests/` — Node test files using `node --test`.
- `public/` — Icons, manifest, service worker, and static assets.
- `docs/` — Contributor and project documentation.
- `src/app/guide`, `/help`, `/docs`, `/contributing` — User-facing web documentation.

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
- Keep pure logic in `lib/` so it can be tested with Node.
- Prefer existing dependencies and patterns over adding new ones.
- Do not add network calls, analytics, or remote writing storage.

## Review process

A maintainer will read your pull request, ask questions if needed, and help get
it ready. Reviews focus on correctness, accessibility, simplicity, and keeping
Scripta pleasant to use. You may be asked to split a large pull request or add
a test; that is normal and not a rejection.

## Documentation and web pages

If you change a user-facing feature, check whether these need an update:

- `src/app/guide/page.jsx` — user guide
- `src/app/help/page.jsx` — help and FAQ accordion
- `src/app/docs/page.jsx` — documentation hub
- `src/app/docs/[slug]/page.jsx` — rendered docs map (add new docs here)
- `src/app/changelog/page.jsx` — rendered changelog
- `src/app/contributing/page.jsx` — contributor overview
- `README.md` and files in `docs/`
- `CHANGELOG.md`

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
