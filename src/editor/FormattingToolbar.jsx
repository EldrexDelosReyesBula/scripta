"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  Code,
  DotsThree,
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

const HISTORY_TOOLS = [
  { id: "undo", label: "Undo", shortcut: "Ctrl+Z", icon: ArrowUUpLeft },
  { id: "redo", label: "Redo", shortcut: "Ctrl+Shift+Z", icon: ArrowUUpRight },
];

const PRIMARY_GROUPS = [
  [
    { id: "bold", label: "Bold", shortcut: "Ctrl+B", icon: TextB },
    { id: "italic", label: "Italic", shortcut: "Ctrl+I", icon: TextItalic },
    { id: "heading", label: "Heading", icon: TextH },
  ],
  [
    { id: "quote", label: "Quote", shortcut: "Ctrl+Shift+9", icon: Quotes },
    { id: "bullets", label: "Bulleted list", shortcut: "Ctrl+Shift+8", icon: ListBullets },
    { id: "numbers", label: "Numbered list", shortcut: "Ctrl+Shift+7", icon: ListNumbers },
  ],
  [
    { id: "link", label: "Link", shortcut: "Ctrl+K", icon: LinkSimple },
    { id: "image", label: "Image", icon: ImageIcon },
  ],
];

const MORE_TOOLS = [
  { id: "table", label: "Table", icon: Table },
  { id: "code", label: "Code block", icon: Code },
  { id: "math", label: "Math block", icon: MathOperations },
  { id: "mermaid", label: "Mermaid diagram", icon: Graph },
  { id: "center", label: "Center text (HTML)", icon: TextAlignCenter },
  { id: "hr", label: "Divider", icon: Minus },
];

function keepSelection(event) {
  // Keep the textarea selection when a toolbar button is pressed.
  event.preventDefault();
}

export default function FormattingToolbar({
  onCommand,
  onOpenImage,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const closeOnOutside = (event) => {
      if (!moreRef.current?.contains(event.target)) setMoreOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [moreOpen]);

  function runButton(id) {
    if (id === "undo") {
      onUndo?.();
      return;
    }
    if (id === "redo") {
      onRedo?.();
      return;
    }
    if (id === "image") {
      onOpenImage();
      return;
    }
    onCommand(id);
  }

  function runMoreTool(id) {
    setMoreOpen(false);
    onCommand(id);
  }

  return (
    <div className="formatting-toolbar" role="toolbar" aria-label="Markdown formatting">
      <div className="formatting-actions">
        <div className="formatting-group" role="group" aria-label="Undo and redo">
          {HISTORY_TOOLS.map(({ id, label, shortcut, icon: Icon }) => {
            const disabled = id === "undo" ? !canUndo : !canRedo;
            return (
              <button
                key={id}
                type="button"
                className="formatting-button"
                aria-label={label}
                title={`${label} (${shortcut})`}
                disabled={disabled}
                onMouseDown={keepSelection}
                onClick={() => runButton(id)}
              >
                <Icon size={16} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {PRIMARY_GROUPS.map((group, groupIndex) => (
          <div className="formatting-group" key={groupIndex}>
            {group.map(({ id, label, shortcut, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className="formatting-button"
                aria-label={label}
                title={shortcut ? `${label} (${shortcut})` : label}
                onMouseDown={keepSelection}
                onClick={() => runButton(id)}
              >
                <Icon size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="formatting-more" ref={moreRef}>
        <button
          type="button"
          className={`formatting-button formatting-more-button ${moreOpen ? "active" : ""}`}
          aria-label="More formatting tools"
          aria-haspopup="menu"
          aria-expanded={moreOpen}
          title="More tools"
          onMouseDown={keepSelection}
          onClick={() => setMoreOpen((open) => !open)}
        >
          <DotsThree size={19} weight="bold" aria-hidden="true" />
        </button>
        {moreOpen && (
          <div className="formatting-more-menu" role="menu" aria-label="More formatting tools">
            {MORE_TOOLS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                className="formatting-more-item"
                onMouseDown={keepSelection}
                onClick={() => runMoreTool(id)}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
