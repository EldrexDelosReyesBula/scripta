# Scripta Documentation

This folder holds project documentation for contributors and maintainers.
Every document is also published on the website, and each rendered page keeps a
**View on GitHub** link to its source file:

- **User guide** — https://escripta.vercel.app/guide (source: `guide/` Markdown files)
- **Help & FAQ** — https://escripta.vercel.app/help (accordion answers)
- **Documentation hub** — https://escripta.vercel.app/docs
- **Contributor overview** — https://escripta.vercel.app/contributing
- **Changelog** — https://escripta.vercel.app/changelog

Rendered documentation pages include Previous and Next links so you can read
the guides in order without returning to the hub.

## User and project docs

- [Using Scripta](guide/getting-started.md) — categorized writer guides for
  views, preferences, backups, Markdown, alignment, images, Mermaid diagrams,
  shortcuts, history, Trash, exports, and offline use. Each Markdown file has
  frontmatter for its title, description, order, and group.
  Web: https://escripta.vercel.app/guide
- [Engineering Standards and Principles](STANDARDS.md) — product principles,
  maintainability, code comments, SSR/hydration, SEO, accessibility, security,
  performance, and review checklist.
  Web: https://escripta.vercel.app/docs/standards
- [AI-Assisted Development Transparency](AI-TRANSPARENCY.md) — how AI tools
  are used during development, what is never shared with them, and how
  contributions are disclosed.
  Web: https://escripta.vercel.app/docs/ai-transparency

## Contributor docs

- [Contributing](../CONTRIBUTING.md) — ways to help, setup, and pull requests.
  Web: https://escripta.vercel.app/docs/contributing
- [Architecture](ARCHITECTURE.md) — how the app is organized, where data lives,
  and how rendering, image optimization, and change tracking work.
  Web: https://escripta.vercel.app/docs/architecture
- [Development](DEVELOPMENT.md) — local setup, scripts, web docs workflow,
  coding conventions, and deployment.
  Web: https://escripta.vercel.app/docs/development
- [Testing](TESTING.md) — automated suites, adding tests, and manual UI checks.
  Web: https://escripta.vercel.app/docs/testing
- [Roadmap](ROADMAP.md) — ideas and areas where help is welcome.
  Web: https://escripta.vercel.app/docs/roadmap
- [Code of Conduct](../CODE_OF_CONDUCT.md)
  Web: https://escripta.vercel.app/docs/code-of-conduct
- [Security Policy](../SECURITY.md)
  Web: https://escripta.vercel.app/docs/security
- [Support](../SUPPORT.md)
  Web: https://escripta.vercel.app/docs/support
- [Changelog](../CHANGELOG.md)
  Web: https://escripta.vercel.app/changelog

## Agent and contributor guidance

- `AGENTS.md` at the repository root explains how coding agents should check
  the installed Next.js 16 documentation before changing framework code, and
  points to the project's standards and testing expectations.
- `CHANGELOG.md` follows Keep a Changelog and Semantic Versioning. Add
  user-visible changes under `[Unreleased]`.
- Every public route, including new doc slugs, belongs in
  `src/app/sitemap.js` and in the navigation or pager that leads to it.

## GitHub templates and automation

- `.github/ISSUE_TEMPLATE/` — bug, feature, documentation, and accessibility reports.
- `.github/DISCUSSION_TEMPLATE/` — ideas, Q&A, show and tell, and announcements.
- `.github/PULL_REQUEST_TEMPLATE.md` — pull request checklist.
- `.github/workflows/` — CI tests, production build, and CodeQL scanning.
- `.github/dependabot.yml` — dependency update checks.
- `.github/release.yml` — release-note categories.

## Support

Scripta is free and open source under the MIT License. Optional support is
available through [PayPal](https://www.paypal.com/paypalme/eldrexbula). Support
does not unlock features or change how writing is stored.
