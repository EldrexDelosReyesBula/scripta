"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowsOut,
  TextAlignCenter,
  TextAlignLeft,
  TextAlignRight,
} from "@phosphor-icons/react";
import MarkdownBody from "./MarkdownBody.jsx";

const IMAGE_SIZES = [
  { key: "small", label: "S", width: 240, title: "Small (240px)" },
  { key: "medium", label: "M", width: 420, title: "Medium (420px)" },
  { key: "large", label: "L", width: 640, title: "Large (640px)" },
  { key: "full", label: "Full", width: null, title: "Full width (clear size)" },
];

const IMAGE_ALIGNS = [
  { key: "left", label: "Left", icon: TextAlignLeft },
  { key: "center", label: "Center", icon: TextAlignCenter },
  { key: "right", label: "Right", icon: TextAlignRight },
];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function rectPosition(rect, width, estimatedHeight) {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const left = clamp(rect.left, 12, Math.max(12, viewportWidth - width - 12));
  let top = rect.bottom + 8;
  if (top + estimatedHeight > viewportHeight - 12) {
    top = Math.max(12, rect.top - estimatedHeight - 8);
  }
  return { left, top, width };
}

function readImageState(image) {
  const widthAttr = Number.parseInt(image.getAttribute("width") || "", 10);
  const styleWidth = image.style.width ? Number.parseFloat(image.style.width) : NaN;
  const currentWidth = Number.isFinite(widthAttr) && widthAttr > 0
    ? widthAttr
    : Number.isFinite(styleWidth) && styleWidth > 0
      ? Math.round(styleWidth)
      : null;

  let currentAlign = image.getAttribute("align") || null;
  if (!currentAlign) {
    const style = image.style;
    if (style.marginLeft === "auto" && style.marginRight === "auto") currentAlign = "center";
    else if (style.marginLeft === "auto") currentAlign = "right";
    else if (style.marginLeft === "0px" || style.display === "block") currentAlign = "left";
  }
  if (!["left", "center", "right"].includes(currentAlign)) currentAlign = null;

  return {
    src: image.getAttribute("src") || "",
    alt: image.getAttribute("alt") || "",
    currentWidth,
    currentAlign,
  };
}

// Preview with image controls. Inline change cards live in the editor only.
export default function MarkdownPreview({
  content,
  title,
  onUpdateImage,
  className = "",
  emptyHint = "Nothing to preview yet. Start typing Markdown on the left.",
}) {
  const containerRef = useRef(null);
  const openedByTouchRef = useRef(false);
  const lastTouchUpRef = useRef(0);
  const [popover, setPopover] = useState(null);

  const updateFromTarget = useCallback(
    (target) => {
      const container = containerRef.current;
      if (!container || !target || !container.contains(target)) {
        setPopover(null);
        return;
      }
      if (target.closest?.(".preview-popover")) return;

      const image = target.closest?.("img");
      if (image && onUpdateImage) {
        const info = readImageState(image);
        if (info.src) {
          const width = Math.min(300, window.innerWidth - 24);
          const rect = image.getBoundingClientRect();
          setPopover({
            type: "image",
            ...info,
            key: `image:${info.src}`,
            position: rectPosition(rect, width, 112),
          });
          return;
        }
      }

      setPopover(null);
    },
    [onUpdateImage],
  );

  const handleMouseOver = useCallback(
    (event) => {
      // Browsers dispatch compatibility mouse events right after a touch tap;
      // ignore those so they cannot reopen a card the tap just toggled closed.
      if (
        typeof performance !== "undefined" &&
        performance.now() - lastTouchUpRef.current <= 700
      ) {
        return;
      }
      openedByTouchRef.current = false;
      const target = event.target;
      // Keep the image toolbar open while the pointer crosses the gap between
      // the image and the toolbar buttons.
      if (popover?.type === "image" && popover.position) {
        const { left, top, width } = popover.position;
        const nearToolbar =
          event.clientX >= left - 16 &&
          event.clientX <= left + width + 16 &&
          event.clientY >= top - 20 &&
          event.clientY <= top + 170;
        if (nearToolbar) return;
      }
      updateFromTarget(target);
    },
    [popover, updateFromTarget],
  );

  const handlePointerUp = useCallback(
    (event) => {
      if (event.pointerType === "mouse") return;
      openedByTouchRef.current = true;
      lastTouchUpRef.current = typeof performance !== "undefined" ? performance.now() : 0;
      const target = event.target;
      if (target.closest?.(".preview-popover")) return;
      const image = target.closest?.("img");
      const nextKey = image && onUpdateImage
        ? `image:${image.getAttribute("src") || ""}`
        : null;
      if (nextKey && popover?.key === nextKey) {
        setPopover(null);
        return;
      }
      updateFromTarget(target);
    },
    [onUpdateImage, popover?.key, updateFromTarget],
  );

  const hasPopover = Boolean(popover);

  useEffect(() => {
    if (!hasPopover) return undefined;
    const closeOnOutside = (event) => {
      const container = containerRef.current;
      if (container && !container.contains(event.target)) setPopover(null);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [hasPopover]);

  useEffect(() => {
    if (!popover) return undefined;
    const close = () => setPopover(null);
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [popover]);

  function applyImageChange(changes) {
    if (!popover || popover.type !== "image" || !onUpdateImage) return;
    onUpdateImage(popover.src, changes);
    setPopover(null);
  }

  return (
    <article
      ref={containerRef}
      className={`preview-page markdown-body ${className}`.trim()}
      onMouseOver={handleMouseOver}
      onMouseLeave={() => {
        if (!openedByTouchRef.current) setPopover(null);
      }}
      onPointerUp={handlePointerUp}
    >
      {title ? <h1 className="preview-title">{title}</h1> : null}
      {content.trim() ? (
        <MarkdownBody content={content} />
      ) : (
        <p className="preview-empty">{emptyHint}</p>
      )}

      {popover?.type === "image" && (
        <div
          className="preview-popover image-size-toolbar"
          role="toolbar"
          aria-label="Image size and alignment"
          style={{
            left: `${popover.position.left}px`,
            top: `${popover.position.top}px`,
            width: `${popover.position.width}px`,
          }}
        >
          <div className="image-toolbar-row">
            <span className="image-toolbar-label">Size</span>
            <div className="image-toolbar-buttons">
              {IMAGE_SIZES.map((size) => (
                <button
                  type="button"
                  key={size.key}
                  className={
                    (size.width === null && popover.currentWidth === null) ||
                    (size.width !== null && popover.currentWidth === size.width)
                      ? "active"
                      : ""
                  }
                  title={size.title}
                  aria-pressed={
                    (size.width === null && popover.currentWidth === null) ||
                    (size.width !== null && popover.currentWidth === size.width)
                  }
                  onClick={() => applyImageChange({ width: size.width })}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>
          <div className="image-toolbar-row">
            <span className="image-toolbar-label">Align</span>
            <div className="image-toolbar-buttons">
              {IMAGE_ALIGNS.map(({ key, label, icon: Icon }) => (
                <button
                  type="button"
                  key={key}
                  className={popover.currentAlign === key ? "active" : ""}
                  title={`Align ${label.toLowerCase()}`}
                  aria-label={`Align image ${label.toLowerCase()}`}
                  aria-pressed={popover.currentAlign === key}
                  onClick={() => applyImageChange({ align: key })}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
              {popover.currentAlign && (
                <button
                  type="button"
                  className="image-toolbar-reset"
                  title="Clear alignment"
                  onClick={() => applyImageChange({ align: null })}
                >
                  <ArrowsOut size={13} />
                </button>
              )}
            </div>
          </div>
          <p className="image-toolbar-hint">
            {popover.currentWidth ? `${popover.currentWidth}px` : "Original width"} · updates
            the Markdown source
          </p>
        </div>
      )}
    </article>
  );
}
