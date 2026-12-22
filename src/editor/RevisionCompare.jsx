"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  X,
} from "@phosphor-icons/react";
import MarkdownBody from "./MarkdownBody.jsx";
import {
  compareRevisionToCurrent,
  fullDateLabel,
} from "../../lib/revision-compare.js";

// Side-by-side comparison of the live draft and a selected saved revision.
export default function RevisionCompare({
  revision,
  currentContent,
  currentSavedAt,
  currentUnsaved = false,
  onClose,
  onRestore,
}) {
  const dialogRef = useRef(null);

  const comparison = useMemo(
    () => compareRevisionToCurrent(revision, currentContent),
    [revision, currentContent],
  );

  useEffect(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.focus();
    return () => previousFocus?.focus?.();
  }, []);

  if (!revision) return null;

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const savedAtLabel = fullDateLabel(revision.createdAt) || "Unknown date";
  const currentSavedLabel = fullDateLabel(currentSavedAt);
  const hasWordDiff = comparison.addedWords > 0 || comparison.removedWords > 0;

  return (
    <div
      className="compare-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="compare-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <header className="compare-header">
          <div>
            <span className="compare-kicker">Changelog review</span>
            <h2 id="compare-title">Compare saved version with current draft</h2>
            <p className="compare-subtitle">
              Selected version from <strong>{savedAtLabel}</strong>. Review the
              differences before restoring anything.
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close comparison"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </header>

        <div className="compare-stats" aria-live="polite">
          {comparison.changed ? (
            <>
              {comparison.addedWords > 0 && (
                <span className="compare-stat added">
                  +{comparison.addedWords} {comparison.addedWords === 1 ? "word" : "words"}
                </span>
              )}
              {comparison.removedWords > 0 && (
                <span className="compare-stat removed">
                  −{comparison.removedWords} {comparison.removedWords === 1 ? "word" : "words"}
                </span>
              )}
              {!hasWordDiff && <span>Formatting or spacing changed</span>}
              {(comparison.addedLines > 0 || comparison.removedLines > 0) && (
                <span className="compare-stat-lines">
                  Lines +{comparison.addedLines} / −{comparison.removedLines}
                </span>
              )}
              <span className="compare-stat-note">
                Changed blocks are highlighted in each pane.
              </span>
            </>
          ) : (
            <span className="compare-stat-note">
              This saved version is identical to your current draft.
            </span>
          )}
        </div>

        {comparison.changed && hasWordDiff && (
          <div className="compare-word-diff" aria-label="Word-level differences">
            <span className="compare-diff-label">
              <ArrowsLeftRight size={12} /> Word changes
            </span>
            <div className="compare-word-tokens">
              {comparison.tokens.map((token, index) => {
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
          </div>
        )}

        <div className="compare-grid">
          <section className="compare-pane compare-current" aria-label="Current draft">
            <header className="compare-pane-head">
              <strong>Current draft</strong>
              <small>
                {currentUnsaved
                  ? "Includes unsaved edits"
                  : currentSavedLabel
                    ? `Saved ${currentSavedLabel}`
                    : "Live editor content"}
              </small>
            </header>
            <div className="compare-pane-body markdown-body">
              {String(currentContent ?? "").trim() ? (
                <MarkdownBody
                  content={currentContent}
                  annotations={comparison.currentChanges}
                />
              ) : (
                <p className="preview-empty">Your current draft is empty.</p>
              )}
            </div>
          </section>

          <section className="compare-pane compare-revision" aria-label="Saved version">
            <header className="compare-pane-head">
              <strong>Saved version</strong>
              <small>{savedAtLabel}</small>
            </header>
            <div className="compare-pane-body markdown-body">
              {String(revision.content ?? "").trim() ? (
                <MarkdownBody
                  content={revision.content}
                  annotations={comparison.revisionChanges}
                />
              ) : (
                <p className="preview-empty">This saved version was empty.</p>
              )}
            </div>
          </section>
        </div>

        <footer className="compare-footer">
          <p className="restore-note">
            Restoring replaces your current draft with this saved version and
            keeps both in history.
          </p>
          <div className="dialog-actions compare-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>
              Keep editing
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={onRestore}
            >
              <ArrowCounterClockwise size={15} /> Restore this version
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
