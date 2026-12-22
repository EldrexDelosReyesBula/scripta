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
- **Image and SVG pills in the editor.** Markdown image syntax and `<img>` tags
  are covered by a compact `[image]` pill so base64 image data and source code
  cannot be edited accidentally. Select the pill to open a preview panel, then
  choose **Collapse** to return to the pill. SVG images, SVG data URLs, and
  inline `<svg>` blocks use a `[svg]` pill whose panel shows the read-only SVG
  code. Safe inline SVG blocks also render as images in the preview and exports.
  Very long source lines, such as embedded image data URLs, scroll horizontally
  instead of wrapping into hundreds of rows. Click outside the pill on the
  source line to place the caret and continue typing above or below it; inserting
  an image does not add extra blank lines around the source.
- **Adjacent images stay separate.** Resizing or aligning an image writes an
  HTML image tag and Scripta adds the blank line needed before the next block,
  so an image immediately followed by another image still renders correctly.
  When the same image source appears more than once, preview controls update the
  specific image you clicked.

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
the preview width. Use **Expand** to open a larger view, then use **Zoom out**,
**Zoom in**, **Fit**, and **100%** controls to inspect it. Large diagrams also
open in a scrollable canvas in the preview; scroll or swipe inside the canvas
to pan across wide or tall diagrams. On touch screens, pinch the expanded
diagram to zoom, then pan with one finger. The zoom buttons remain available
for precise control, and the expanded view respects phone safe areas.
Printing and exports include the complete diagram without the zoom toolbar. If
a diagram cannot be parsed, the preview shows the error message and the original
code so you can fix the block.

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
