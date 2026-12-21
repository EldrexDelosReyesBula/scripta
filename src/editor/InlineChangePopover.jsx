"use client";

import { useId, useState } from "react";
import {
  ArrowsLeftRight,
  ClockCounterClockwise as History,
} from "@phosphor-icons/react";
import {
  relativeTimeLabel,
  statusLabel,
} from "../../lib/inline-changes.js";

function toneFor(annotation) {
  if (annotation.status.startsWith("unsaved")) return "unsaved";
  if (annotation.status === "added") return "added";
  if (annotation.status === "edited") return "edited";
  return "original";
}

function formatCount(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function ChangeCardBody({ annotation }) {
  if (!annotation) return null;
  const tone = toneFor(annotation);
  const hasCounts = annotation.addedWords > 0 || annotation.removedWords > 0;
  const showDiff =
    annotation.status !== "original" && Array.isArray(annotation.tokens) && annotation.tokens.length > 0;

  return (
    <div className={`change-card-body tone-${tone}`}>
      <div className="change-card-head">
        <span className={`change-badge ${tone}`}>{statusLabel(annotation)}</span>
        <span className="change-card-time">
          {annotation.changedAt
            ? `${relativeTimeLabel(annotation.changedAt)} · ${new Date(annotation.changedAt).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}`
            : "Not saved yet"}
        </span>
      </div>

      {annotation.status === "original" && (
        <p className="change-card-note">
          No edits since this block was first saved in your local history.
        </p>
      )}

      {annotation.status.startsWith("unsaved") && (
        <p className="change-card-note">
          This block is not in your last saved version yet. Scripta saves after a
          short pause in typing.
        </p>
      )}

      {showDiff && (
        <div className="change-diff" aria-label="Word changes in this paragraph">
          {annotation.tokens.map((token, index) => {
            if (token.added) {
              return (
                <ins className="diff-token added" key={index}>
                  {token.value}
                </ins>
              );
            }
            if (token.removed) {
              return (
                <del className="diff-token removed" key={index}>
                  {token.value}
                </del>
              );
            }
            return <span key={index}>{token.value}</span>;
          })}
        </div>
      )}

      <div className="change-card-foot">
        {hasCounts ? (
          <span className="change-counts">
            {annotation.addedWords > 0 && (
              <span className="diff-count added">
                +{formatCount(annotation.addedWords, "word", "words")}
              </span>
            )}
            {annotation.removedWords > 0 && (
              <span className="diff-count removed">
                −{formatCount(annotation.removedWords, "word", "words")}
              </span>
            )}
          </span>
        ) : (
          <span className="change-counts muted">
            {annotation.status === "original"
              ? "Unchanged history block"
              : "No word changes recorded"}
          </span>
        )}
        <span className="change-card-source">
          <History size={12} /> Lines {annotation.startLine}–{annotation.endLine}
        </span>
      </div>
    </div>
  );
}

// Chip for the block at the cursor; reveals its change card on hover/focus.
export function ChangeChip({ annotation, showChanges = true }) {
  const [open, setOpen] = useState(false);
  const popoverId = useId();
  if (!showChanges || !annotation) return null;

  const tone = toneFor(annotation);
  const summaryParts = [];
  if (annotation.addedWords > 0) summaryParts.push(`+${annotation.addedWords}`);
  if (annotation.removedWords > 0) summaryParts.push(`−${annotation.removedWords}`);
  if (annotation.changedAt) summaryParts.push(relativeTimeLabel(annotation.changedAt));

  return (
    <span
      className="change-chip-wrap"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={`change-chip tone-${tone} ${open ? "open" : ""}`}
        aria-describedby={open ? popoverId : undefined}
        aria-label={`Inline change note for line ${annotation.startLine}: ${statusLabel(annotation)}`}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((value) => !value)}
      >
        <ArrowsLeftRight size={12} />
        <span>Line {annotation.startLine}</span>
        <span className={`change-chip-status ${tone}`}>{statusLabel(annotation)}</span>
        {summaryParts.length > 0 && (
          <span className="change-chip-summary">{summaryParts.join(" · ")}</span>
        )}
      </button>
      {open && (
        <span className="change-chip-popover" id={popoverId} role="tooltip">
          <ChangeCardBody annotation={annotation} />
        </span>
      )}
    </span>
  );
}

// Floating change card for the preview pane.
export function ChangeFloatingCard({ annotation, position }) {
  if (!annotation || !position) return null;
  return (
    <div
      className="preview-popover change-floating-card"
      role="tooltip"
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
        width: `${position.width}px`,
      }}
    >
      <ChangeCardBody annotation={annotation} />
    </div>
  );
}
