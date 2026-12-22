<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Scripta project notes for coding agents

These notes sit outside the Next.js generated blocks above and should be kept
when the CLI refreshes its reminders.

- Scripta is a local-first Markdown editor. Never add accounts, cloud sync,
  telemetry, analytics, remote manuscript storage, or AI features that send
  writing off the device.
- Read `docs/STANDARDS.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md`, and
  `docs/TESTING.md` before changing behavior. They are the project's engineering
  and contribution contract.
- Documentation sources live in Markdown (`docs/`, `README.md`,
  `CONTRIBUTING.md`, `CHANGELOG.md`, and other root docs) and are rendered on
  the website. Categorized writer guides live in `docs/guide/` and render at
  `/guide` and `/guide/[slug]`. Do not duplicate long guide text in JSX or merge
  the guides back into one long page.
- Keep pure logic in `lib/` with tests in `tests/`. Run `npm test` and
  `npm run build` before finishing.
- Preserve concurrent or unrelated edits in the working tree. Do not revert,
  reformat, or stage files you did not change.
- Keep comments plain and explain why, not what. Do not add AI attribution or
  tool signatures inside source files or docs.
- Never paste private manuscripts, credentials, personal data, or security
  reports into prompts, issues, tests, or fixtures.
- Update `CHANGELOG.md` under `[Unreleased]` for user-visible changes and
  update the writer guide or Help & FAQ when behavior or wording changes.
- For any persistent user-facing change, mention substantial AI assistance
  briefly in the pull request as described in `docs/AI-TRANSPARENCY.md`.

