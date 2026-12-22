---
title: Images, diagrams, and math
description: Insert and size images, build tables, write code and math, and customize Mermaid diagrams.
order: 3
group: Content and media
---

# Images, diagrams, and math

## Images

Links use a label followed by a URL. Images use the same pattern with an
exclamation mark and helpful alt text.

```markdown
[Visit a website](https://example.com)
![A short image description](https://example.com/image.jpg)
```

Links do not open automatically. Remote images are requested from their host
when the preview displays them.

- **Insert without typing syntax.** Use the image button in the toolbar, paste a
  copied image into the editor, or drag an image file onto it.
- **Local files stay local.** Local image files are embedded in the document as
  data URLs and stay on this device. Files up to 8 MB are accepted.
- **Large pasted images are optimized.** Copied screenshots and photos are
  resized and re-encoded in the browser when they exceed the local threshold, so
  pasting does not freeze the editor or turn a draft into megabytes of base64.
  Ordinary copied text keeps normal paste behavior.
- **Sized image syntax.** Scripta understands a small extension such as
  `![Diagram](https://example.com/diagram.png =480)` or `=480x260` and renders it
  as a sized image. Standard Markdown readers may show it as plain text; leave
  plain `![alt](url)` syntax when portability matters most.
- **Change size and alignment in the preview.** Hover or tap an image to reveal
  the size and alignment toolbar. Changes update the Markdown source
  immediately. Dragging a size control keeps the aspect ratio when the image
  has both width and height set.
- **Find images in the editor.** Lines containing image Markdown or an `<img>`
  tag show a small `[image]` pill near the right edge of the editor. Select the
  pill to jump to the image source. Very long source lines, such as embedded
  image data URLs, scroll horizontally instead of wrapping into hundreds of
  rows.

## Tables, code, and math

Separate table cells with vertical bars. Use three or more hyphens in the
second row to mark the header.

```markdown
| Item | Note |
| --- | --- |
| Draft | Saved locally |
| Copy | Export when needed |
```

Wrap code blocks in three backticks. Use single dollar signs for inline math
and double dollar signs for a display formula.

````markdown
```js
const nextLine = "keep writing";
```

Inline: $x^2 + y^2 = z^2$

$$
\int_0^1 x^2\,dx = \frac{1}{3}
$$
````

Code blocks longer than ten wrapped lines start collapsed in the preview. Use
**Show all** in the code block footer to reveal the full contents, and **Show
less** to fold it again. Printing and exports always include the full code
block.

Limited HTML is allowed for simple layouts such as aligned blocks and tables.
Scripts, event handlers, iframes, and unsafe URLs are stripped before display.
Inline styles are filtered to a safe list of layout and typography properties.

## Mermaid diagrams

Use a fenced code block with the language `mermaid`:

````markdown
```mermaid
flowchart TD
  Idea --> Draft
  Draft --> Refine
```
````

A diagram renders on the client and follows the page theme: light uses
Mermaid's default theme and dark uses its dark theme. Scripta initializes
Mermaid with strict security and SVG text labels, and scales diagrams to fit
the preview width. If a diagram cannot be parsed, the preview shows the error
message and the original code so you can fix the block.

### Customize Mermaid

The simplest, most predictable way to customize a diagram is to use Mermaid's
own syntax inside the block:

- Choose a direction with `flowchart LR`, `TD`, `BT`, or `RL`.
- Group nodes with `subgraph` and give nodes readable labels with
  `A[Readable label]`.
- Style a group of nodes with `classDef` and `class`, for example
  `classDef accent fill:#e8f0ff,stroke:#2f6fd8;` and `class A accent;`.
- Style one node with `style A fill:#fff3bf,stroke:#8a6d1d;` and a connector
  with `linkStyle 0 stroke:#2f6fd8;`.
- Use `sequenceDiagram` with `autonumber` and `Note over` for conversations, or
  other Mermaid diagram types such as `classDiagram`, `stateDiagram-v2`,
  `erDiagram`, `gantt`, `journey`, and `pie`.
- Keep labels short. Long labels and wide diagrams scroll horizontally instead
  of breaking the page.

```mermaid
flowchart LR
  Idea[Idea] --> Draft[Draft]
  Draft --> Refine[Refine]
  classDef accent fill:#e8f0ff,stroke:#2f6fd8,color:#1c2b45;
  class Draft accent;
```

Scripta sets the Mermaid theme and security options for each render, and has
no separate diagram settings screen; customization lives inside the fenced
block. Avoid embedding HTML labels, click handlers, or scripts in diagrams;
strict mode blocks active content, and script-like configuration should not be
relied on. Diagram-level Mermaid init directives may work for some settings,
but `classDef`, `style`, and `linkStyle` survive the app's light/dark theme
switch more reliably. Edit the block and check the preview again to see the
updated diagram.
