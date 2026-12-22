# Changelog

All notable changes to **Scripta** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-22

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
- Web documentation hub (`/docs`), Help & FAQ (`/help`), and contributor overview (`/contributing`).
- Rendered documentation pages for contributor docs, policies, and the MIT License under `/docs/...`, each with a **View on GitHub** link.
- Rendered `/changelog` webpage from `CHANGELOG.md`, also with a **View on GitHub** link.
- Help & FAQ answers now use accessible, collapsible accordion items.
- Expanded writer guide covering split view, formatting toolbar, images, diagrams, inline changes, history, and exports.
- Categorized writer guide at `/guide`: six focused Markdown-backed pages with a categorized hub, Previous/Next navigation, and frontmatter-driven titles, descriptions, order, and groups instead of one long guide page. Guide sources now live under `docs/guide/`.
- Contributor docs: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `SUPPORT.md`, and `docs/` architecture, development, testing, and roadmap guides.
- GitHub issue templates for bugs, features, documentation, and accessibility; pull request template; contact links.
- GitHub Discussions templates for ideas, Q&A, show and tell, announcements, and general topics.
- CI/CD helpers: CodeQL analysis workflow, Dependabot configuration, and release-note categories.
- Updated privacy policy, terms of use, README overview, footer navigation, documentation links, and sitemap for the new pages.
- README rewritten as a project overview with links to user and contributor docs.
- Footer navigation expanded with help, docs, changelog, contributing, discussions, and open source links.
- Revision review now shows each selected version's full date and time, with a side-by-side comparison of the saved version against the current draft before restoring.
- Full-desk backup and restore in **Preferences → Backup and restore**: download every draft, trashed draft, saved version, and preference as one JSON file, then import it on this or another device.
- Collapsible code blocks in previews: long code blocks and wrapped payloads start folded with **Show all** and **Show less** controls; printing and exports still include the full block.
- Image line markers in the editor: lines containing image Markdown or `<img>` tags show a compact `[image]` pill that selects the image source when clicked, and very long source lines scroll horizontally instead of wrapping into hundreds of rows.
- Documentation pager and **Back to Scripta** links now use arrow icons instead of literal arrow characters, and **Back to Scripta** sits above the page title instead of below the Previous/Next pager.
- Inline change details appear directly when hovering or tapping changed text in the editor only; the preview remains free of change annotations.
- Inline change notes can be turned off completely in **Preferences**, hiding editor highlights and change cards.
- Editor undo and redo history with toolbar buttons and `Ctrl`/`Cmd` + `Z`, `Ctrl`/`Cmd` + `Shift` + `Z`, and `Ctrl`/`Cmd` + `Y` shortcuts; short typing bursts group into one undo step while toolbar and image actions undo separately.
- Keyboard shortcuts for quotes and bulleted or numbered lists, and a **More** toolbar menu for tables, code, math, Mermaid diagrams, centered text, and dividers.

### Changed

- Simplified the image dialog to an upload-first flow with collapsible link, alt text, and size options; images insert at the cursor position captured when the dialog opens.
- Removed the toolbar inline-change chip and toggle; inline change visibility now lives in Preferences, and preview panes no longer show inline change annotations.
- Updated the writer guide and Help & FAQ for backups, collapsed code blocks, editor image pills, and editor-only inline change notes.
- Landing page documentation link now points to the documentation hub at `/docs`.

### Fixed

- Balanced the spacing between the draft title and formatting toolbar in split view.
- Quote, bulleted-list, and numbered-list commands now work on empty lines and blank documents, preserve the selection, and toggle or convert existing markers.
- Print output now includes only the document content, without editor chrome, split-pane headers, or duplicate rendered panes.
- Pasting large images copied from social apps no longer blocks the editor; image processing and compression run asynchronously, and ordinary copied text keeps native paste behavior.
