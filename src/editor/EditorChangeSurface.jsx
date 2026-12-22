"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { buildEditorChangeSegments } from "../../lib/inline-changes.js";
import { findEditorImageLines, hasLongSourceLine } from "../../lib/editor-images.js";
import { ChangeCardBody } from "./InlineChangePopover.jsx";

const CARD_HEIGHT_ESTIMATE = 290;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function placeCard(x, y) {
  const margin = 8;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(340, Math.max(220, viewportWidth - margin * 2));
  const left = clamp(
    x + 14,
    margin,
    Math.max(margin, viewportWidth - width - margin),
  );
  let top = y + 18;
  if (top + CARD_HEIGHT_ESTIMATE > viewportHeight - margin) {
    top = Math.max(margin, y - CARD_HEIGHT_ESTIMATE - 12);
  }
  return { left, top, width };
}

function findTextPosition(root, targetOffset) {
  if (!root || targetOffset < 0) return null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let remaining = targetOffset;
  let lastNode = null;
  let lastLength = 0;
  let node = walker.nextNode();
  while (node) {
    const length = node.nodeValue?.length || 0;
    // Prefer the start of the next text node at exact boundaries; a collapsed
    // range at the end of whitespace (such as a blank line) has no rectangle.
    if (remaining < length) return { node, offset: remaining };
    if (length > 0) {
      lastNode = node;
      lastLength = length;
    }
    remaining -= length;
    node = walker.nextNode();
  }
  if (lastNode && remaining === 0) return { node: lastNode, offset: lastLength };
  return null;
}

function samePills(first, second) {
  if (first.length !== second.length) return false;
  return first.every((pill, index) => {
    const other = second[index];
    return (
      pill.key === other.key &&
      Math.abs(pill.top - other.top) < 0.5 &&
      Math.abs(pill.left - other.left) < 0.5
    );
  });
}

// Editor textarea with an aligned highlight layer, image pill markers and
// hover/tap change cards. Preview panes intentionally stay annotation-free.
export default function EditorChangeSurface({
  value,
  annotations = [],
  showChanges = true,
  textareaRef,
  ariaLabel = "Write your document in Markdown",
  placeholder,
  onChange,
  onSelect,
  onKeyUp,
  onClick,
  onKeyDown,
  onPaste,
}) {
  const wrapRef = useRef(null);
  const mirrorRef = useRef(null);
  const lastTouchUpRef = useRef(0);
  const frameRef = useRef(0);
  const pendingPointRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [portalReady, setPortalReady] = useState(false);
  const [imagePills, setImagePills] = useState([]);

  const imageLines = useMemo(() => findEditorImageLines(value), [value]);
  const unwrapLongLines = useMemo(() => hasLongSourceLine(value), [value]);

  const segments = useMemo(
    () =>
      showChanges
        ? buildEditorChangeSegments(value, annotations)
        : [{ type: "text", text: String(value ?? "") }],
    [showChanges, value, annotations],
  );

  const measureImagePills = useCallback(() => {
    const mirror = mirrorRef.current;
    const wrap = wrapRef.current;
    if (!mirror || !wrap || !imageLines.length) {
      setImagePills((current) => (current.length ? [] : current));
      return;
    }
    const wrapRect = wrap.getBoundingClientRect();
    const next = [];
    for (const image of imageLines) {
      const position = findTextPosition(mirror, image.start);
      if (!position) continue;
      const range = document.createRange();
      try {
        range.setStart(position.node, position.offset);
        range.collapse(true);
      } catch {
        continue;
      }
      const rect = range.getBoundingClientRect();
      const top = rect.top - wrapRect.top;
      if (top < -24 || top > wrapRect.height + 12) continue;
      next.push({
        key: `${image.line}-${image.start}`,
        line: image.line,
        alt: image.alt,
        embedded: image.embedded,
        start: image.start,
        top,
        // Keep the marker at the right edge so it does not cover the start of
        // the image syntax and stays visible while long lines scroll sideways.
        left: Math.max(0, wrapRect.width - 70),
      });
    }
    setImagePills((current) => (samePills(current, next) ? current : next));
  }, [imageLines]);

  const syncMirror = useCallback(() => {
    const textarea = textareaRef?.current;
    const mirror = mirrorRef.current;
    if (!textarea || !mirror) return;
    const width = `${textarea.clientWidth}px`;
    const height = `${textarea.clientHeight}px`;
    if (mirror.style.width !== width) mirror.style.width = width;
    if (mirror.style.height !== height) mirror.style.height = height;
    if (mirror.scrollTop !== textarea.scrollTop) mirror.scrollTop = textarea.scrollTop;
    if (mirror.scrollLeft !== textarea.scrollLeft) mirror.scrollLeft = textarea.scrollLeft;
    measureImagePills();
  }, [measureImagePills, textareaRef]);

  useLayoutEffect(() => {
    syncMirror();
  }, [segments, syncMirror, unwrapLongLines, imageLines]);

  useEffect(() => {
    setPortalReady(true);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    const textarea = textareaRef?.current;
    if (!textarea) return undefined;
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(syncMirror) : null;
    observer?.observe(textarea);
    window.addEventListener("resize", syncMirror);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncMirror);
    };
  }, [syncMirror, textareaRef]);

  useEffect(() => {
    if (!showChanges) {
      setHovered(null);
      setPinned(null);
    }
  }, [showChanges]);

  useEffect(() => {
    const active = hovered || pinned;
    if (!active) return;
    const annotation = annotations[active.index];
    if (!annotation || annotation.status === "original") {
      setHovered(null);
      setPinned(null);
    }
  }, [annotations, hovered, pinned]);

  useEffect(() => {
    if (!pinned) return undefined;
    const closeOnOutside = (event) => {
      const textarea = textareaRef?.current;
      if (textarea && event.target === textarea) return;
      setPinned(null);
    };
    const closeOnScroll = () => {
      setHovered(null);
      setPinned(null);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("scroll", closeOnScroll, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("scroll", closeOnScroll, true);
    };
  }, [pinned, textareaRef]);

  const findChangeAtPoint = useCallback(
    (clientX, clientY) => {
      const mirror = mirrorRef.current;
      if (!mirror) return null;
      const marks = mirror.querySelectorAll("[data-editor-change]");
      for (const mark of marks) {
        const index = Number(mark.getAttribute("data-annotation-index"));
        if (!Number.isInteger(index) || !annotations[index]) continue;
        const rects = mark.getClientRects();
        for (const rect of rects) {
          if (
            clientX >= rect.left - 2 &&
            clientX <= rect.right + 2 &&
            clientY >= rect.top - 1 &&
            clientY <= rect.bottom + 1
          ) {
            return { index, annotation: annotations[index] };
          }
        }
      }
      return null;
    },
    [annotations],
  );

  const processHoverPoint = useCallback(() => {
    frameRef.current = 0;
    const point = pendingPointRef.current;
    pendingPointRef.current = null;
    if (!point || !showChanges) return;
    if (
      typeof performance !== "undefined" &&
      performance.now() - lastTouchUpRef.current <= 700
    ) {
      return;
    }
    syncMirror();
    const match = findChangeAtPoint(point.x, point.y);
    if (!match) {
      setPinned(null);
      setHovered(null);
      return;
    }
    setHovered((current) => {
      if (current?.index === match.index) return current;
      return { index: match.index, position: placeCard(point.x, point.y) };
    });
  }, [findChangeAtPoint, showChanges, syncMirror]);

  function handleMouseMove(event) {
    if (!showChanges) return;
    if (event.buttons) {
      setHovered(null);
      return;
    }
    if (
      typeof performance !== "undefined" &&
      performance.now() - lastTouchUpRef.current <= 700
    ) {
      return;
    }
    pendingPointRef.current = { x: event.clientX, y: event.clientY };
    if (!frameRef.current) {
      frameRef.current = requestAnimationFrame(processHoverPoint);
    }
  }

  function handlePointerUp(event) {
    if (event.pointerType === "mouse") return;
    lastTouchUpRef.current =
      typeof performance !== "undefined" ? performance.now() : 0;
    setHovered(null);
    if (!showChanges) {
      setPinned(null);
      return;
    }
    syncMirror();
    const match = findChangeAtPoint(event.clientX, event.clientY);
    if (!match) {
      setPinned(null);
      return;
    }
    setPinned((current) => {
      if (current?.index === match.index) return null;
      return { index: match.index, position: placeCard(event.clientX, event.clientY) };
    });
  }

  function handleScroll() {
    syncMirror();
    setHovered(null);
  }

  function handleChange(event) {
    setHovered(null);
    setPinned(null);
    onChange?.(event);
  }

  function selectImageSource(offset) {
    const textarea = textareaRef?.current;
    if (!textarea) return;
    const position = Math.min(Math.max(0, offset), textarea.value.length);
    textarea.focus();
    textarea.setSelectionRange(position, position);
  }

  const active = showChanges ? hovered || pinned : null;
  const activeAnnotation =
    active &&
    annotations[active.index] &&
    annotations[active.index].status !== "original"
      ? annotations[active.index]
      : null;

  return (
    <div
      ref={wrapRef}
      className={`editor-change-wrap ${unwrapLongLines ? "is-unwrapped" : ""}`.trim()}
    >
      <div
        className={`editor-change-mirror ${unwrapLongLines ? "is-unwrapped" : ""}`.trim()}
        ref={mirrorRef}
        aria-hidden="true"
      >
        {segments.map((segment, index) => {
          if (segment.type === "text") {
            return <span key={index}>{segment.text}</span>;
          }
          const annotation = segment.annotation;
          const changed = annotation.status !== "original";
          return (
            <mark
              key={`${index}-${annotation.key || annotation.startLine}`}
              className={`editor-change-mark ${changed ? "is-changed" : "is-original"} status-${annotation.status}`}
              data-annotation-index={annotation.index}
              data-editor-change={changed ? "true" : undefined}
            >
              {segment.text}
            </mark>
          );
        })}
        {"\u200b"}
      </div>
      <textarea
        ref={textareaRef}
        className="markdown-editor"
        aria-label={ariaLabel}
        value={value}
        placeholder={placeholder}
        wrap={unwrapLongLines ? "off" : "soft"}
        spellCheck="true"
        onChange={handleChange}
        onSelect={onSelect}
        onKeyUp={onKeyUp}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onMouseMove={showChanges ? handleMouseMove : undefined}
        onMouseLeave={showChanges ? () => setHovered(null) : undefined}
        onPointerUp={showChanges ? handlePointerUp : undefined}
        onScroll={handleScroll}
        onBlur={showChanges ? () => setHovered(null) : undefined}
      />
      {imagePills.length > 0 && (
        <div className="editor-image-pills">
          {imagePills.map((pill) => (
            <button
              type="button"
              key={pill.key}
              className="editor-image-pill"
              title={`Image on line ${pill.line}${pill.alt ? `: ${pill.alt}` : ""}. Select image source.`}
              aria-label={`Image on line ${pill.line}${pill.alt ? `: ${pill.alt}` : ""}. Select image source.`}
              style={{
                top: `${pill.top}px`,
                left: `${pill.left}px`,
              }}
              onClick={() => selectImageSource(pill.start)}
            >
              [image]
            </button>
          ))}
        </div>
      )}
      {showChanges &&
        portalReady &&
        activeAnnotation &&
        active &&
        createPortal(
          <div
            className="preview-popover change-floating-card editor-change-card"
            role="tooltip"
            style={{
              left: `${active.position.left}px`,
              top: `${active.position.top}px`,
              width: `${active.position.width}px`,
            }}
          >
            <ChangeCardBody annotation={activeAnnotation} />
          </div>,
          document.body,
        )}
    </div>
  );
}
