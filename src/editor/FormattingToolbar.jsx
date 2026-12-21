"use client";

import {
  Code,
  Graph,
  Image as ImageIcon,
  LinkSimple,
  ListBullets,
  ListNumbers,
  MathOperations,
  Minus,
  Quotes,
  Table,
  TextAlignCenter,
  TextB,
  TextH,
  TextItalic,
} from "@phosphor-icons/react";
import { ChangeChip } from "./InlineChangePopover.jsx";

const TOOL_GROUPS = [
  [
    { id: "bold", label: "Bold", shortcut: "Ctrl+B", icon: TextB },
    { id: "italic", label: "Italic", shortcut: "Ctrl+I", icon: TextItalic },
    { id: "heading", label: "Heading", icon: TextH },
  ],
  [
    { id: "link", label: "Link", shortcut: "Ctrl+K", icon: LinkSimple },
    { id: "image", label: "Image", icon: ImageIcon },
    { id: "table", label: "Table", icon: Table },
  ],
  [
    { id: "code", label: "Code block", icon: Code },
    { id: "quote", label: "Quote", icon: Quotes },
    { id: "bullets", label: "Bulleted list", icon: ListBullets },
    { id: "numbers", label: "Numbered list", icon: ListNumbers },
  ],
  [
    { id: "math", label: "Math block", icon: MathOperations },
    { id: "mermaid", label: "Mermaid diagram", icon: Graph },
    { id: "center", label: "Center selected text (HTML)", icon: TextAlignCenter },
    { id: "hr", label: "Divider", icon: Minus },
  ],
];

export default function FormattingToolbar({
  onCommand,
  onOpenImage,
  annotation,
  showChanges,
}) {
  return (
    <div className="formatting-toolbar" role="toolbar" aria-label="Markdown formatting">
      <div className="formatting-actions">
        {TOOL_GROUPS.map((group, groupIndex) => (
          <div className="formatting-group" key={groupIndex}>
            {group.map(({ id, label, shortcut, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className="formatting-button"
                aria-label={label}
                title={shortcut ? `${label} (${shortcut})` : label}
                // Keep the textarea selection when a toolbar button is pressed.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => (id === "image" ? onOpenImage() : onCommand(id))}
              >
                <Icon size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="formatting-meta">
        <ChangeChip annotation={annotation} showChanges={showChanges} />
      </div>
    </div>
  );
}
