# Testing

Scripta uses Node's built-in test runner. No browser test runner is required for
the current suite.

## Run the tests

```bash
npm test
```

The suite covers:

- `tests/local-store.test.js` — documents, revisions, Trash, and deletion.
- `tests/history.test.js` — grouping revisions by local day.
- `tests/exports.test.js` — Markdown, HTML, and Word export helpers.
- `tests/markdown-editing.test.js` — selection wrapping, links, prefixes,
  snippets, offsets, and image Markdown updates.
- `tests/markdown-html.test.js` — sanitize schema, style filtering, URL rules,
  and plugin rendering.
- `tests/inline-changes.test.js` — block splitting, word diffs, and change
  annotations.

## Adding a test

1. Put pure logic in `lib/` so it can be imported in Node.
2. Create or extend a test file in `tests/` using `node:test` and `node:assert/strict`.
3. Use `fake-indexeddb` when testing storage behavior.
4. Run `npm test` and `npm run build` before opening a pull request.

Keep tests small and focused on behavior. When fixing a bug, add a test that
would have failed before the fix when practical.

## Manual checks for UI changes

- Open the editor at `/?view=editor`.
- Try Write, Split, and Preview modes.
- Add and edit a paragraph, then check the footer save status.
- Open history, compare a version, and restore one.
- Move a draft to Trash, restore it, then delete it permanently.
- Insert an image from a URL and from a local file.
- Toggle theme, font size, high contrast, and reading spacing.
- Check keyboard navigation and focus visibility.
- Visit `/help`, then open and close accordion questions with a mouse and keyboard.
- Visit `/docs`, each `/docs/<slug>` page, and `/changelog`; confirm the rendered content and the View on GitHub link.
- Follow the footer links for Changelog, Docs, Contributing, Discussions, Security, Support, and License.
- Check a narrow mobile width and a wide desktop width.
- Run `npm run build` to catch route and rendering errors.
