"use client";

import { useMemo, useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { analyzeCodeBlock, codeBlockToggleLabel } from "../../lib/code-blocks.js";

// Wrap long or large code blocks behind a show-all control so payloads such as
// embedded data URLs do not take over the reading pane.
export default function CodeBlock({ code, children, collapsible = true, ...props }) {
  const meta = useMemo(() => analyzeCodeBlock(code), [code]);
  const [expanded, setExpanded] = useState(false);

  if (!collapsible || !meta.collapsible) {
    return <pre {...props}>{children}</pre>;
  }

  const Icon = expanded ? CaretUp : CaretDown;
  return (
    <div
      className={`scripta-code-block ${expanded ? "is-expanded" : "is-collapsed"}`}
      style={{ "--code-lines": meta.maxLines }}
    >
      <pre {...props}>{children}</pre>
      <div className="scripta-code-block-footer">
        <span>
          {meta.lineCount === 1 ? "1 long line" : `${meta.lineCount} lines`}
        </span>
        <button
          type="button"
          className="scripta-code-block-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          <Icon size={12} aria-hidden="true" />
          {codeBlockToggleLabel(meta, expanded)}
        </button>
      </div>
    </div>
  );
}
