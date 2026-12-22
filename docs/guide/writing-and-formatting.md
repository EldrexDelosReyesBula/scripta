---
title: Writing and formatting
description: Markdown basics, list tips, text alignment, and the formatting toolbar.
order: 2
group: Write and format
---

# Writing and formatting

The editor accepts plain Markdown, so you can keep your hands on the keyboard
or use the toolbar when you want a reminder of the syntax.

## Markdown basics

Scripta supports GitHub-flavored Markdown, KaTeX math, tables, task lists,
images, and a limited, sanitized subset of HTML. Use hashes for headings,
asterisks for emphasis, and backticks for code. Blank lines separate blocks.

```markdown
# A main heading
## A smaller heading

A paragraph with **bold**, *italic*, and `inline code`.

- A bullet
- Another bullet

1. A numbered step
2. The next step

> A quotation or note
```

## Bullet and list tips

- Keep one blank line before and after a list so the list starts and ends
  cleanly.
- Use the same marker for neighboring bullets. Mixing `-` and `*` is valid
  Markdown, but a consistent marker is easier to edit by hand.
- Use the bulleted-list or numbered-list toolbar buttons to add or remove
  prefixes on selected lines.
- Task lists use brackets and a space:

  ```markdown
  - [ ] Draft the opening
  - [x] Read it once out loud
  ```

- To add a second paragraph or a nested list inside a list item, indent the
  following lines under the item's text. Two spaces is enough under `- item`
  and `1. item`; four spaces also reads clearly. Keep the indentation
  consistent inside one list.

  ```markdown
  - Outer item
    - Nested item
    - Another nested item
  - Back to the outer list
  ```

- Leave a blank line between list items when you want a looser, more spacious
  list. A tight list without blank lines keeps the preview compact.
- Numbered lists render in order even if every item starts with `1.`. Use
  explicit numbers when the source needs to be readable on its own.
- To put a literal asterisk or hyphen at the start of a line, escape it with a
  backslash, or wrap it in backticks.
- A `>` prefix turns selected lines into a quotation. Use the quote button to
  toggle the prefix on or off.

## Text alignment

Normal Markdown text is **left-aligned**. Nothing in the editor centers
ordinary paragraphs by default. Text only becomes centered when it is wrapped
in HTML or an inline style that asks for it, such as the block inserted by the
**Center text (HTML)** toolbar command. Standard Markdown has no paragraph
alignment syntax, so Scripta uses safe limited HTML for this.

The center button wraps the selected text in a small HTML block:

```html
<div align="center">
  Centered line
</div>
```

To align a block differently, wrap it in the matching container. Leave a blank
line before and after the HTML block so Markdown treats it as its own block.

```html
<div align="left">
  Left-aligned line
</div>

<div align="right">
  Right-aligned line
</div>

<p style="text-align: justify">
  A justified paragraph stretches its spaces so both edges line up.
</p>
```

If a paragraph or heading looks centered when you did not intend it, look for
an opening `<div align="center">` or `style="text-align: center"` above it and
remove or change the wrapper. Keep wrappers closed so alignment does not leak
into following blocks. The sanitizer allows `align` on blocks such as `div`,
`p`, and `span`, and allows safe `text-align` inline styles. Alignment is a
layout hint; it does not change the Markdown text itself.

Table columns have their own alignment syntax. In the separator row, `:---`
left-aligns, `:---:` centers, and `---:` right-aligns a column.

```markdown
| Left | Center | Right |
| :--- | :---: | ---: |
| A | B | C |
```

Images are aligned separately in the preview: hover or tap an image and use the
**Align** buttons for left, center, right, or to clear alignment. Scripta writes
the matching `align` attribute and margin styles into the image tag for you.
Plain Markdown images stay untouched until you change their size or alignment.
See [Images, diagrams, and math](/guide/images-and-diagrams#images) for image
insertion and sizing.

## Formatting toolbar

The toolbar above the editor wraps the selection or inserts a placeholder for
common Markdown. It is arranged in groups:

- **Undo / Redo** reverse and repeat your recent edits in this document.
- **Bold**, **Italic**, and **Heading** style inline text or line starts.
- **Quote**, **Bulleted list**, and **Numbered list** toggle line prefixes.
- **Link** and **Image** insert links and open the image dialog.
- The **More** menu (three dots) holds **Table**, **Code block**, **Math
  block**, **Mermaid diagram**, **Center text (HTML)**, and **Divider**.

Hover a toolbar button to see its name and shortcut. Toolbar buttons keep the
textarea selection while inserting markup. If text is selected for the center
command, it is placed inside the centered HTML block; otherwise a short
placeholder is inserted. The **More** menu closes when you pick a tool, click
outside it, or press `Escape`.
