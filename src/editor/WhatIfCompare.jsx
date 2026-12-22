"use client";

import { useEffect, useMemo, useRef } from "react";
import { ArrowsLeftRight, Check, Flask, X } from "@phosphor-icons/react";
import MarkdownBody from "./MarkdownBody.jsx";
import { focusedDiffTokens, summarizeWhatIf } from "../../lib/what-if.js";

// Side-by-side comparison of the untouched draft and the what-if experiment.
export default function WhatIfCompare({
  baseContent,
  draftContent,
  onClose,
  onApply,
  onDiscard,
}) {
  const dialogRef = useRef(null);
  const summary = useMemo(
    () => summarizeWhatIf({ base: baseContent, draft: draftContent }),
    [baseContent, draftContent],
  );

  useEffect(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.focus();
    return () => previousFocus?.focus?.();
  }, []);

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

  const hasWordDiff = summary.addedWords > 0 || summary.removedWords > 0;
  const diffTokens = useMemo(
    () => (hasWordDiff ? focusedDiffTokens(summary.tokens) : []),
    [hasWordDiff, summary.tokens],
  );

  return (
    <div
      className="compare-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="compare-dialog what-if-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="what-if-compare-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <header className="compare-header">
          <div>
            <span className="compare-kicker">
              <Flask size={12} /> What-if experiment
            </span>
            <h2 id="what-if-compare-title">What-if draft vs current draft</h2>
            <p className="compare-subtitle">
              Your current draft has not changed. Apply the what-if to keep it as
              an undoable edit, or discard it and keep writing.
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close what-if comparison"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </header>

        <div className="compare-stats" aria-live="polite">
          {summary.changed ? (
            <>
              {summary.addedWords > 0 && (
                <span className="compare-stat added">
                  +{summary.addedWords} {summary.addedWords === 1 ? "word" : "words"}
                </span>
              )}
              {summary.removedWords > 0 && (
                <span className="compare-stat removed">
                  −{summary.removedWords} {summary.removedWords === 1 ? "word" : "words"}
                </span>
              )}
              {!hasWordDiff && <span>Formatting or spacing changed</span>}
              <span className="compare-stat-note">
                The current draft stays safe until you apply.
              </span>
            </>
          ) : (
            <span className="compare-stat-note">
              The what-if draft is identical to your current draft.
            </span>
          )}
        </div>

        {summary.changed && hasWordDiff && (
          <div className="compare-word-diff" aria-label="Word-level differences">
            <span className="compare-diff-label">
              <ArrowsLeftRight size={12} /> Word changes
            </span>
            <div className="compare-word-tokens">
              {diffTokens.map((token, index) => {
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
              <small>Untouched while experimenting</small>
            </header>
            <div className="compare-pane-body markdown-body">
              {String(baseContent ?? "").trim() ? (
                <MarkdownBody content={baseContent} />
              ) : (
                <p className="preview-empty">Your current draft is empty.</p>
              )}
            </div>
          </section>

          <section className="compare-pane compare-what-if" aria-label="What-if draft">
            <header className="compare-pane-head">
              <strong>What-if draft</strong>
              <small>Not saved until applied</small>
            </header>
            <div className="compare-pane-body markdown-body">
              {String(draftContent ?? "").trim() ? (
                <MarkdownBody content={draftContent} />
              ) : (
                <p className="preview-empty">Your what-if draft is empty.</p>
              )}
            </div>
          </section>
        </div>

        <footer className="compare-footer">
          <p className="restore-note">
            Applying replaces the current draft and can be undone with Ctrl+Z.
          </p>
          <div className="dialog-actions compare-actions">
            <button type="button" className="button button-quiet" onClick={onDiscard}>
              Discard what-if
            </button>
            <button type="button" className="button button-quiet" onClick={onClose}>
              Keep editing
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={onApply}
              disabled={!summary.changed}
            >
              <Check size={15} /> Apply what-if
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
