---
title: Shortcuts and workflows
description: Keyboard shortcuts, undo and redo, and habits for moving through drafts quickly.
order: 4
group: Write and format
---

# Shortcuts and workflows

## Keyboard shortcuts

Scripta adds a small set of shortcuts on top of normal text editing:

| Shortcut | Action |
| --- | --- |
| `Ctrl`/`Cmd` + `B` | Bold the selection or insert a bold placeholder |
| `Ctrl`/`Cmd` + `I` | Italicize the selection or insert an italic placeholder |
| `Ctrl`/`Cmd` + `K` | Insert a link and select the URL placeholder |
| `Ctrl`/`Cmd` + `S` | Save the current draft immediately |
| `Ctrl`/`Cmd` + `Z` | Undo the last editor change |
| `Ctrl`/`Cmd` + `Shift` + `Z` or `Ctrl`/`Cmd` + `Y` | Redo the last undone change |
| `Ctrl`/`Cmd` + `Shift` + `7` | Toggle a numbered list on the selected lines |
| `Ctrl`/`Cmd` + `Shift` + `8` | Toggle a bulleted list on the selected lines |
| `Ctrl`/`Cmd` + `Shift` + `9` | Toggle a quote prefix on the selected lines |
| `Escape` | Close the More menu, history panel, dialogs, or preview popovers |
| `Arrow Left` / `Arrow Right` | Resize Split view when the divider is focused |
| `Home` / `End` | Jump the focused divider to minimum or maximum width |

Undo and redo cover editor actions as well as typing, and the toolbar buttons
disable when there is nothing to undo or redo. Quick bursts of typing are
grouped so one undo removes a short run of keystrokes instead of a single
character. Normal typing, Backspace, selection, cut, copy, and paste still
work as usual, and menus, dialogs, and the editor footer use ordinary keyboard
navigation.

## Faster editing and advanced workflows

- **Write in plain Markdown first.** Typing `## `, `- `, `1. `, `> `, or `**`
  is often faster than reaching for a button. Format the block after you have
  written the thought.
- **Use the title as your outline.** The first `# Heading` gives a new draft a
  useful title automatically when one has not been set yet, and the title
  appears above the preview.
- **Keep a reusable skeleton.** Put your usual headings, checklist, or table
  skeleton in a scratch draft and copy it into new documents. Scripta is
  local-first, so the skeleton stays on your device too.
- **Build a repeated section with copy and paste.** Table columns, Mermaid
  class definitions, and centre/right wrappers repeat cleanly when copied as
  source text.
- **Use the toolbar as a markup reference.** Pause on a toolbar button to see
  the Markdown it inserts, then type that syntax directly next time. Open
  **More** for tables, code, math, Mermaid, centered text, and dividers.
- **Reach for list shortcuts.** Select a few lines and press
  `Ctrl`/`Cmd` + `Shift` + `8` for bullets, `7` for a numbered list, or `9`
  for a quote instead of typing each prefix by hand.
- **Undo in layers.** A short burst of typing undoes as one step, while
  toolbar actions and image edits undo separately. Use the toolbar undo/redo
  buttons or the shortcuts when you want to try an edit and step back quickly.
- **Work in Split view for layout checks.** Keep the preview open while
  adjusting tables, images, and alignment. Use Write or Preview when you want
  fewer distractions.
- **Keep long documents navigable.** Give headings clear names, keep one main
  idea per section, and use the document search to jump between drafts.
- **Compare before restoring.** In History, choose a saved version, review the
  diff against the previous version, then use **Compare with current** to see
  the saved version and your live draft side by side. Restoring always creates a
  new version, so the older timeline stays intact.
- **Judge changes before autosave catches up.** While you edit, the editor sees
  unsaved blocks as changed compared with the last saved revision. Hover or tap
  changed text in the editor to see exactly which words were added or removed.
  Turn the notes off in **Preferences → Inline change notes** when you want a
  plainer writing surface.
- **Back up the whole desk.** Use **Preferences → Backup and restore → Download
  backup** for a single file with drafts, Trash, version history, and
  preferences, then import it later or on another device. Use document exports
  when you need Markdown, HTML, Word-compatible, or print-ready copies instead.
- **Install for offline writing.** Install Scripta from the welcome page or
  browser controls, then keep writing without a connection. The app shell is
  cached after a successful visit; your drafts were already local.
