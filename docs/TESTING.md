# Testing

Scripta uses Node's built-in test runner. No browser test runner is required for
the current suite. Browser-only behavior is kept small and separated from pure
logic in `lib/`.

## Run the tests

```bash
npm test
```

The suite covers:

- `tests/local-store.test.js` — documents, revisions, Trash, and deletion.
- `tests/history.test.js` — grouping revisions by local day.
- `tests/exports.test.js` — Markdown, HTML, and Word export helpers, titles,
  escaping, and filenames.
- `tests/markdown-editing.test.js` — selection wrapping, links, prefixes,
  snippets, offsets, image Markdown, sized-image updates, and image source
  validation.
- `tests/markdown-html.test.js` — sanitize schema, style filtering, URL rules,
  limited HTML alignment and sizing, and plugin rendering.
- `tests/inline-changes.test.js` — block splitting, word diffs, unsaved change
  annotations, line offsets, and fenced diagram preservation.
- `tests/image-diff.test.js` — compacting embedded image payloads in word diffs
  and annotations.
- `tests/image-input.test.js` — adaptive edge calculation for oversized images,
  filename handling, and image validation.
- `tests/revision-compare.test.js` — unchanged detection, changed blocks, word
  and line statistics, and full revision date labels.
- `tests/guide-docs.test.js` — guide frontmatter parsing, grouping, ordering,
  and loading the categorized Markdown files.
- `tests/backup.test.js` — full-desk backup serialization, validation, and
  summary descriptions.
- `tests/code-blocks.test.js` and `tests/editor-images.test.js` — collapsible
  code block limits and editor image-line markers.
- `tests/editor-history.test.js` and `tests/preferences.test.js` — editor
  undo/redo and preference normalization.

Run `npm run build` as well to catch route, metadata, server-rendering, and
client-boundary errors. CI checks both `npm test` and the production build.

## Adding a test

1. Put pure logic in `lib/` so it can be imported in Node.
2. Create or extend a test file in `tests/` using `node:test` and
   `node:assert/strict`.
3. Use `fake-indexeddb` when testing storage behavior.
4. Add a focused test when fixing a bug, if practical.
5. Run `npm test` and `npm run build` before opening a pull request.

Keep tests small and focused on behavior. Do not include private manuscript
text, real personal data, or secrets in fixtures.

## Manual checks for UI changes

- Open the editor at `/?view=editor`.
- Try Write, Split, and Preview modes, and resize the split divider with a
  pointer and with the keyboard.
- Add and edit a paragraph, then check the footer save status and undo/redo
  with the toolbar and `Ctrl`/`Cmd` + `Z`, `Ctrl`/`Cmd` + `Shift` + `Z`, and
  `Ctrl`/`Cmd` + `Y`.
- Add and edit a paragraph, then check the footer save status.
- Try the formatting toolbar groups and the **More** menu (table, code, math,
  Mermaid, center text, divider); check `Ctrl`/`Cmd` + `B`, `I`, `K`, `S`, and
  the list/quote shortcuts.
- Check **Preferences**: theme, writing size, inline change notes, higher
  contrast, roomier reading, and reduce motion. Download a backup, import it
  again, and confirm drafts, Trash, history, and preferences come back. Confirm
  choices persist after reload.
- Insert an image from a URL, a local file, paste, and drag-and-drop; try size
  and alignment controls in the preview. Check a large pasted image is
  optimized without blocking typing.
- Check text alignment: normal text stays left-aligned, the center command
  inserts a centered wrapper, and `<div align="right">`/`style="text-align:
  ..."` blocks render correctly. Check table column alignment syntax.
- Add a Mermaid block and a deliberately broken Mermaid block; confirm
  responsive rendering, light/dark theme changes, and a readable error fallback.
- Hover or tap changed text in the editor; confirm the preview stays free of
  change annotations. Turn inline change notes off in Preferences and confirm
  editor highlights and cards hide.
- Add a code block longer than ten lines and confirm it starts folded in the
  preview, opens with **Show all**, and remains complete in print and export.
- Add an embedded image line and confirm the editor shows a `[image]` pill and
  scrolls horizontally instead of wrapping the data URL.
- Open history, check the selected version's full date and time, use **Compare
  with current**, and restore one.
- Export Markdown, HTML, Word, and PDF/print; confirm print output contains only
  document content.
- Move a draft to Trash, restore it, then delete it permanently.
- Toggle theme, font size, high contrast, reading spacing, and reduced motion.
- Check keyboard navigation and visible focus across toolbar, documents,
  history, dialogs, and image controls.
- Visit `/guide`, confirm the categorized guide cards come from the Markdown
  frontmatter, open each `/guide/<slug>` page, check Previous/Next and source
  links, then visit `/help` and open and close accordion questions with a mouse
  and keyboard.
- Visit `/docs`, each `/docs/<slug>` page, and `/changelog`; confirm rendered
  Markdown, working heading anchors, Previous/Next pager links, the View on
  GitHub link, and metadata titles without a doubled brand.
- Follow footer links for Markdown guide, Help & FAQ, Changelog, Docs,
  Contributing, Discussions, Security, Support, License, and PayPal support.
- Check a narrow mobile width and a wide desktop width.
- Turn off JavaScript where practical and confirm static docs/help content and
  accordions still read correctly.
- Run `npm run build` to catch route and rendering errors.
