# Engineering Standards and Principles

This document describes how Scripta is built and what a good change looks
like. It is a working standard, not a rulebook for its own sake. When a rule
gets in the way of a clearly better result, explain why in the pull request.

## Product principles

1. **Local-first by default.** Writing, revisions, preferences, and exports
   stay in the browser. Do not add accounts, cloud sync, telemetry, AI text
   generation, or remote draft storage without an explicit product decision.
2. **Plain Markdown stays plain.** Scripta may add conveniences around
   Markdown, but the source remains readable and editable in any text editor.
3. **Calm over clever.** The interface should feel quiet and predictable.
   Prefer clear labels, small surfaces, and standard browser behavior over
   bespoke interactions.
4. **History is a safety net.** Restoring an old version creates a new version
   and keeps the timeline. Never silently discard a draft or its revisions.
5. **Accessible and legible for everyone.** Keyboard access, visible focus,
   readable contrast, reduced motion, native semantics, and honest error
   messages are part of the feature, not polish saved for later.
6. **Open and transparent.** The code, docs, changelog, and AI-assisted
   development practice are public. Explain decisions and report problems
   honestly.

## Qualities we look for

- **Correct.** It does what the docs and labels say, including edge cases such
  as empty drafts, unavailable storage, unreadable images, and offline use.
- **Simple.** Prefer the smallest design that solves the problem. Remove
  moving parts instead of adding switches.
- **Readable.** Code should be easy to follow without a walkthrough. Names
  describe purpose; functions do one thing; data flow is explicit.
- **Testable.** Pure logic lives in `lib/` with small tests in `tests/`.
  Browser-only behavior is isolated so most rules can be checked in Node.
- **Resilient.** Storage and image failures show a useful message and leave
  existing writing intact. Exports and restores never lose history.
- **Fast enough to feel calm.** Do not block typing for image processing,
  diffing, or preview rendering. Defer expensive work where possible.
- **Private and safe.** Sanitize rendered HTML, restrict URLs and inline CSS,
  avoid new network calls, and never paste private manuscripts into issues,
  tests, screenshots, or AI prompts.

## Maintainability standards

### Structure

- **Server components by default.** Pages under `src/app/` render on the server
  unless they need browser state or event handlers. Add `"use client"` only to
  the component boundary that needs it.
- **One client entry for the desk.** `src/app/HomeClient.jsx` owns editor state
  and persistence orchestration. Editor parts live in `src/editor/`. Shared
  layout pieces live in `src/app/components/`.
- **Pure logic in `lib/`.** Storage, history grouping, exports, Markdown
  editing, sanitizing, change annotations, and revision comparison belong in
  `lib/` with no React dependency.
- **Small modules with clear boundaries.** Add a helper to the module that owns
  the concept. Avoid catch-all utility files.
- **No duplicated sources of truth.** Markdown files in the repository are the
  source for rendered docs. The writer guide is split into categorized Markdown
  files under `docs/guide/`, rendered at `/guide` and `/guide/[slug]`; do not
  copy guide text into JSX or merge it into one long page. Route lists, doc
  slugs, pager order, navigation, and sitemap entries should agree.
- **Pure browser logic has a home.** New storage, preference, undo-history,
  diff, image, or editing logic belongs in `lib/` with focused tests in
  `tests/`. Components in `src/editor/` and `src/app/` should stay mostly
  presentational and orchestration.
- **In-memory history is not saved history.** Editor undo/redo in
  `lib/editor-history.js` is disposable working state; saved revisions in
  IndexedDB are the recoverable timeline and must never be discarded by an
  undo or restore.

### Code quality

- Match surrounding style, naming, and formatting. Use clear identifiers,
  early returns, and small functions.
- Prefer standard JavaScript features, React primitives, and existing
  dependencies over new packages. A new dependency must clearly earn its
  bundle size and maintenance cost.
- Keep state close to where it is used. Persist only what needs to survive a
  reload, and tolerate storage being unavailable or full.
- Do not hide failures with empty catches. Handle expected browser limits
  deliberately, and show a useful message for user-facing failures.
- Avoid dead code, commented-out blocks, and broad refactors mixed into a
  focused fix.
- Keep CSS scoped to the component or feature. Reuse design tokens such as
  `--ink`, `--muted`, `--line`, and `--accent` instead of new hard-coded colors.
- Prefer semantic HTML and native browser behavior (`details`/`summary`,
  buttons, labels, dialogs with focus management) before adding custom ARIA.

### Code comments

- Write comments that explain **why**, a non-obvious constraint, or an
  intentional tradeoff. Do not repeat what the next line already says.
- Use short, plain sentences. Comment public helpers in `lib/` when their
  contract is not obvious from the signature.
- Keep comments accurate when code changes. A stale comment is a bug.
- Do not add attribution comments such as "generated by ..." or tool
  signatures. Authorship belongs in the commit and pull request history.
- Leave a brief note for surprising browser behavior, sanitizer rules,
  undo-history coalescing, image-optimization limits, and compatibility
  constraints so the next contributor does not undo it by accident.

### Documentation

- User-facing changes update the relevant Markdown file in `docs/guide/` (which
  renders at `/guide`), the Help & FAQ when there is a common question, and
  `CHANGELOG.md` under `[Unreleased]`.
- Contributor-facing changes update the relevant file in `docs/`, especially
  `ARCHITECTURE.md`, `DEVELOPMENT.md`, `TESTING.md`, or this document.
- Documentation is written in Markdown and rendered on the website. Keep it
  readable both on GitHub and on the site. Every rendered page keeps a **View
  on GitHub** link, and docs pages carry Previous/Next pager links so readers
  can move through the guides in order.
- Use relative links between repository docs. The renderer maps them to website
  routes when a page exists. Do not link to private manuscripts or personal
  data.
- Keep `README.md` a product overview. Development commands and contributor
  detail belong in `CONTRIBUTING.md` and `docs/`.
- Keep `AGENTS.md` current for coding agents: it should point to the installed
  Next.js docs, this standards file, and the project's local-first and privacy
  rules. Do not manually remove Next.js generated blocks in that file.
- Keep `CHANGELOG.md` under `[Unreleased]` for changes that have not shipped,
  and preserve entries written by other contributors.

## Server rendering, static generation, and hydration

Scripta is a Next.js App Router application. Public information pages should
be usable without client JavaScript and should arrive as complete HTML.

- **Static first.** `/guide`, `/help`, `/docs`, `/docs/[slug]`, `/changelog`,
  `/contributing`, `/privacy`, and `/terms` are rendered at build time. Add
  `generateStaticParams` and `dynamicParams = false` for a fixed set of slugs.
- **Read files at build time.** Rendered docs read Markdown with `node:fs` in a
  server component. Do not ship filesystem code to the browser.
- **Keep browser APIs inside effects or event handlers.** `window`,
  `document`, `localStorage`, `IndexedDB`, and `navigator` must not run during
  server rendering or at module scope in shared components. Normalize stored
  preferences in `lib/preferences.js` and apply them in an effect.
- **Avoid unstable render output.** Do not call `Date.now()` or `Math.random()`
  in markup that must match between server and client. Use stable dates from
  content or compute relative labels in the browser.
- **Mark the client boundary.** `"use client"` belongs at the top of the file
  that needs interactivity, not in the layout. Do not pass non-serializable
  values from a server component to a client component.
- **Hydration parity.** Server output and the first client render must agree.
  Read device preferences in an effect and tolerate missing storage.
- **Progressive enhancement.** Documentation pages, accordions, navigation, and
  links should work with server-rendered HTML. Native `<details>` is preferred
  for FAQ answers. Mermaid diagrams are intentionally client-rendered; keep
  their source and error fallback readable when rendering fails.

## SEO and discoverability

- **Unique metadata per route.** Export `metadata` from each page. Titles use
  the root template (`%s | Scripta`) or an explicit `title.absolute` when the
  full title needs a different shape. Never duplicate the brand in one title.
  Every indexable page has a clear title, description, and canonical path.
- **Structured data.** The home page describes Scripta as a
  `SoftwareApplication`. Long-form docs may add article/breadcrumb structured
  data when it reflects visible content.
- **Semantic headings.** One `h1` per page, ordered `h2`/`h3` sections, and
  descriptive link text. Rendered Markdown headings get stable ids so section
  links such as `/guide/history-and-recovery#history` work on the website.
- **Share previews.** Root metadata provides Open Graph and Twitter card
  fields. Page-level metadata sets the right title, description, URL, and type
  for the route.
- **Crawlability.** `src/app/sitemap.js` lists every public route, including
  every new doc slug. `src/app/robots.js` points to the sitemap and allows
  crawling. New indexable pages must be linked from a hub, footer, or pager so
  they are reachable without a sitemap.
- **Complete HTML.** Do not hide primary docs content behind a client-only
  fetch. Keep content in Markdown rendered on the server and provide the source
  link on each page.
- **No dead-end docs pages.** Rendered docs use Previous/Next navigation (or a
  clear link back to the docs hub) plus the footer links, while keeping Source
  on GitHub and Back to Scripta available.
- **Canonical site URL.** Use `https://escripta.vercel.app` for absolute
  metadata and sitemap entries.

## Accessibility

- Use native controls and semantics first: links for navigation, buttons for
  actions, headings for structure, `details`/`summary` for disclosures.
- Every interactive control has an accessible name. Icon-only buttons use
  `aria-label` and a helpful `title` when useful.
- Modals and sheets manage focus, trap Tab where appropriate, close on
  `Escape`, and return focus to the trigger.
- Respect visible focus, high contrast, text zoom, reading spacing, and
  reduced motion preferences.
- Never rely on color alone to communicate a change; pair color with labels or
  symbols.
- Check narrow screens and touch targets when changing layout.

## Security and privacy

- Keep the Markdown sanitizer allowlist in `lib/markdown-html.js` strict. New
  tags, attributes, or URL schemes need a security rationale.
- Inline styles are filtered by `sanitizeInlineStyle`; do not bypass it.
  Scripts, event handlers, iframes, unsafe URLs, `url()` in CSS, and remote
  data URLs are blocked intentionally.
- Local images may use validated `data:image/...` URLs. Local file reads happen
  in the browser. Remote images load only when the preview renders them.
- Do not add analytics, third-party fonts, tracking pixels, or remote draft
  storage. External links open in a new tab with `rel="noreferrer"` where the
  page is leaving the app.
- Do not put secrets, tokens, or private manuscript text in the repository,
  tests, fixtures, issues, or prompts.
- Report vulnerabilities privately following `SECURITY.md`.

## Performance

- Keep the editor responsive while typing. Use deferred preview rendering,
  cheap state updates, and asynchronous image processing.
- Keep embedded image data out of diff text and annotation payloads.
- Dynamically import heavy client-only libraries such as Mermaid and KaTeX
  styles rather than shipping them into every server render.
- Avoid unnecessary re-renders and always measure before adding memoization.
- Prefer CSS and native behavior over JavaScript animation. Respect reduced
  motion.
- Keep static assets and documentation routes cacheable by the service worker.

## Testing and review checklist

Before opening a pull request:

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] New pure logic has focused tests in `tests/`.
- [ ] Keyboard use, focus, narrow widths, and both themes were checked for UI
      changes.
- [ ] `docs/`, the writer guide, Help & FAQ, or `CHANGELOG.md` were updated when
      behavior or wording changed.
- [ ] New routes appear in navigation, the sitemap, and any rendered-doc map.
- [ ] No private writing, personal data, secrets, or tracking code was added.
- [ ] AI-assisted work was reviewed and disclosed in the pull request when
      substantial.

See [TESTING.md](TESTING.md), [DEVELOPMENT.md](DEVELOPMENT.md), and
[AI-TRANSPARENCY.md](AI-TRANSPARENCY.md) for more detail.
