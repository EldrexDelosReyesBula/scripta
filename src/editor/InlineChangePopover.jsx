"use client";

import { Fragment } from "react";
import { ClockCounterClockwise as History } from "@phosphor-icons/react";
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

function needsWordGap(previous, current) {
  if (!previous || !current) return false;
  const left = previous.value.slice(-1);
  const right = current.value.slice(0, 1);
  return /[A-Za-z0-9]/.test(left) && /[A-Za-z0-9]/.test(right);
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
            const gap = needsWordGap(annotation.tokens[index - 1], token) ? " " : null;
            let content;
            if (token.added) {
              content = (
                <ins className="diff-token added" key="token">
                  {token.value}
                </ins>
              );
            } else if (token.removed) {
              content = (
                <del className="diff-token removed" key="token">
                  {token.value}
                </del>
              );
            } else {
              content = <span key="token">{token.value}</span>;
            }
            return (
              <Fragment key={index}>
                {gap}
                {content}
              </Fragment>
            );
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
