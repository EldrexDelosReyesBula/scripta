# Changelog

All notable changes to **Scripta** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Web documentation hub (`/docs`), Help & FAQ (`/help`), and contributor overview (`/contributing`).
- Rendered documentation pages for contributor docs, policies, and the MIT License under `/docs/...`, each with a **View on GitHub** link.
- Rendered `/changelog` webpage from `CHANGELOG.md`, also with a **View on GitHub** link.
- Help & FAQ answers now use accessible, collapsible accordion items.
- Expanded writer guide covering split view, formatting toolbar, images, diagrams, inline changes, history, and exports.
- Contributor docs: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `SUPPORT.md`, and `docs/` architecture, development, testing, and roadmap guides.
- GitHub issue templates for bugs, features, documentation, and accessibility; pull request template; contact links.
- GitHub Discussions templates for ideas, Q&A, show and tell, announcements, and general topics.
- CI/CD helpers: CodeQL analysis workflow, Dependabot configuration, and release-note categories.
- Updated privacy policy, terms of use, README overview, footer navigation, documentation links, and sitemap for the new pages.
- README rewritten as a project overview with links to user and contributor docs.
- Footer navigation expanded with help, docs, changelog, contributing, discussions, and open source links.

## [1.0.0] - 2026-12-21

### Added

- Local-first Markdown writing desk with IndexedDB autosave and revision history.
- Write, split, and preview modes, with a formatting toolbar for common Markdown.
- Inline change annotations showing when a paragraph changed and which words were added or removed.
- Markdown rendering with GitHub-flavored Markdown, KaTeX math, Mermaid diagrams, sized images, and limited sanitized HTML.
- Image insertion from files, paste, drag-and-drop, and URLs, with size and alignment controls.
- Trash with restore and permanent delete, plus a searchable document list.
- Exports to Markdown, HTML, Word-compatible `.doc`, and PDF via print.
- Reading preferences: theme, font size, high contrast, reading spacing, and reduced motion.
- Responsive layout for desktop, tablet, and mobile, plus installable PWA assets and service worker caching.
- Landing page, guide, privacy policy, and terms pages with SEO metadata.
