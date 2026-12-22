# Changelog

All notable changes to **Scripta** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Simplified editor chrome by removing redundant status and instructional text while keeping the writing controls focused.
- Mermaid diagrams now open in a larger view with zoom, Fit, 100%, and close controls.
- Mermaid gesture support now includes two-finger pinch zoom in expanded and large canvases, with larger touch targets and safe-area padding on phones.

### Fixed

- Image source pills no longer block caret placement on the surrounding source line, and pasted images insert without extra blank lines.

## [1.1.0] - 2026-12-22

### Added

- Inline Markdown corrections: the editor underlines common mistakes and opens a quick-fix card with the line number, a short explanation, and a one-click fix. Checks cover missing heading spaces, unclosed code fences and inline code, unclosed HTML comments, empty or mistyped Mermaid diagrams, empty or unsafe links and images, unclosed link and image syntax, missing image alt text, unbalanced `**` and `==` markers, unknown callout types, and table header/divider column mismatches. Syntax inside fenced and inline code stays untouched.
- Local-only rich links: inline links have clearer styling, external links open in a new tab with `noopener noreferrer`, and a standalone external link renders as a compact card with its label, domain, and path. Link enrichment is computed offline from the URL alone; Scripta never fetches remote metadata, favicons, or previews.
- What-if drafting: start a separate alternate draft from the toolbar or with `Ctrl`/`Cmd` + `Alt` + `W`, compare it with your current draft in a side-by-side dialog with a focused word diff, then **Apply** it as an undoable edit or **Discard** it. Your current draft stays untouched until you apply, and what-if drafts keep their own undo/redo history and reset when you switch documents.

### Changed

- Refined the mobile landing page: hero actions sit side by side when there is room, decorative orbit art no longer crosses the buttons or page text, feature descriptions use larger readable type, and spacing fits narrower phones and landscape screens.
- Added tests for inline Markdown diagnostics, local rich links, what-if drafts, and adjacent-image resizing regressions.
- Refined editor chrome readability and polish: clearer view-switch and status text, accent caret and selection colors, and a subtle toolbar surface.

### Fixed

- Resizing or aligning an image no longer swallows the next image when two image lines are adjacent. Generated HTML image tags are separated from following content by a blank line so CommonMark still renders the next image.
- Image size and alignment edits now target the specific image you clicked when the same image source appears more than once in a document.
- Markdown diagnostic quick fixes no longer miscount link or image targets that contain parentheses.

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
- Full-desk backup and restore in **Preferences → Backup and restore**: the standard `.sc` container stores every draft, trashed draft, saved version, and preference in one file with a header, optional gzip compression, and a CRC32 integrity check. A plain `.json` backup is also available for integrations and inspection, and importing accepts either format on this or another device.
- Collapsible code blocks in previews: long code blocks and wrapped payloads start folded with **Show all** and **Show less** controls; printing and exports still include the full block. Code blocks also show their language label and a **Copy** action.
- Markdown-aware editor: plain prose opens a simpler plain-writing view with the formatting toolbar hidden, while detected Markdown reveals Write, Split, and Preview controls. Formatting and Markdown tools can be toggled per document without leaving the editor.
- Expanded Markdown and safe HTML: GitHub-style callouts (`> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`), `==highlight==` marks, richer safe HTML tags and layout styles, horizontally scrollable tables, and safe inline SVG blocks rendered as images.
- Editor source pills: pasted Markdown image and `<img>` source is covered by a compact `[image]` pill so long base64 payloads cannot be edited accidentally; selecting it opens a preview panel. SVG images and inline SVG blocks use a `[svg]` pill that expands read-only code and collapses back. Very long source lines scroll horizontally instead of wrapping into hundreds of rows.
- Large Mermaid diagrams gain zoom, Fit, and 100% controls plus a two-dimensional scroll canvas capped to the viewport height, with touch-friendly controls on small screens. Printing and exports include the complete diagram without interactive controls.
- Adaptive layout improvements for notched phones, PWA standalone windows, flip phones, landscape screens, and laptops: safe-area insets, a wrapping editor toolbar, side-by-side split view on short landscape screens, and larger touch targets for diagram controls.
- Added tests for `.sc` backup containers, Markdown usage detection, Mermaid control calculations, SVG pills, callouts, highlights, and expanded safe HTML.
- Documentation pager and **Back to Scripta** links now use arrow icons instead of literal arrow characters, and **Back to Scripta** sits above the page title instead of below the Previous/Next pager.
- Inline change details appear directly when hovering or tapping changed text in the editor only; the preview remains free of change annotations.
- Inline change notes can be turned off completely in **Preferences**, hiding editor highlights and change cards.
- Editor undo and redo history with toolbar buttons and `Ctrl`/`Cmd` + `Z`, `Ctrl`/`Cmd` + `Shift` + `Z`, and `Ctrl`/`Cmd` + `Y` shortcuts; short typing bursts group into one undo step while toolbar and image actions undo separately.
- Keyboard shortcuts for quotes and bulleted or numbered lists, and a **More** toolbar menu for tables, code, math, Mermaid diagrams, centered text, and dividers.

### Changed

- Simplified the image dialog to an upload-first flow with collapsible link, alt text, and size options; images insert at the cursor position captured when the dialog opens.
- Removed the toolbar inline-change chip and toggle; inline change visibility now lives in Preferences, and preview panes no longer show inline change annotations.
- Updated the writer guide and Help & FAQ for `.sc` backups, plain-writing detection, expanded Markdown and HTML, Mermaid diagram controls, collapsed code blocks, editor image and SVG pills, and editor-only inline change notes.
- Landing page documentation link now points to the documentation hub at `/docs`.
- PDF print output hides Mermaid zoom controls and shows the full diagram instead of the scrollable viewport.

### Fixed

- Balanced the spacing between the draft title and formatting toolbar in split view.
- Quote, bulleted-list, and numbered-list commands now work on empty lines and blank documents, preserve the selection, and toggle or convert existing markers.
- Print output now includes only the document content, without editor chrome, split-pane headers, or duplicate rendered panes.
- Pasting large images copied from social apps no longer blocks the editor; image processing and compression run asynchronously, and ordinary copied text keeps native paste behavior.
