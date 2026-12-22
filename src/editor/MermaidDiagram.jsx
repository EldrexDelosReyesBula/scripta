"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowsOut,
  CornersIn,
  CornersOut,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import {
  clampMermaidZoom,
  fitMermaidZoom,
  formatMermaidZoom,
  isLargeMermaidDiagram,
  parseSvgDimensions,
  pinchMermaidZoom,
  stepMermaidZoom,
} from "../../lib/mermaid-controls.js";

let mermaidPromise = null;

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((module) => module.default);
  }
  return mermaidPromise;
}

function currentMermaidTheme() {
  if (typeof document === "undefined") return "default";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "default";
}

function dimensionsFromSvgMarkup(svg) {
  const viewBox = String(svg ?? "").match(/\bviewBox\s*=\s*"([^"]+)"/i)?.[1] || "";
  const width = String(svg ?? "").match(/<svg\b[^>]*\bwidth\s*=\s*"([^"]+)"/i)?.[1] || "";
  const height = String(svg ?? "").match(/<svg\b[^>]*\bheight\s*=\s*"([^"]+)"/i)?.[1] || "";
  return parseSvgDimensions({ viewBox, width, height });
}

// Render a mermaid code block to SVG on the client.
export default function MermaidDiagram({ code, ...rest }) {
  const reactId = useId();
  const renderCounter = useRef(0);
  const canvasRef = useRef(null);
  const expandedCanvasRef = useRef(null);
  const dialogRef = useRef(null);
  const expandButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const pointersRef = useRef(new Map());
  const pinchStartRef = useRef({ distance: 0, zoom: 1 });
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("default");
  const [ready, setReady] = useState(false);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [containerWidth, setContainerWidth] = useState(0);
  const [zoomOverride, setZoomOverride] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setTheme(currentMermaidTheme());
    if (typeof MutationObserver === "undefined") return undefined;
    const observer = new MutationObserver(() => {
      setTheme(currentMermaidTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setError("");
    setReady(false);

    async function renderDiagram() {
      try {
        const mermaid = await loadMermaid();
        if (cancelled) return;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme,
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
          flowchart: { htmlLabels: false, useMaxWidth: false },
          sequence: { useMaxWidth: false },
          gantt: { useMaxWidth: false },
          journey: { useMaxWidth: false },
          class: { useMaxWidth: false },
          state: { useMaxWidth: false },
          er: { useMaxWidth: false },
        });
        renderCounter.current += 1;
        const id = `scripta-mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${renderCounter.current}`;
        const result = await mermaid.render(id, String(code ?? "").trim());
        if (cancelled) return;
        setSvg(result.svg);
        setNatural(dimensionsFromSvgMarkup(result.svg));
        setZoomOverride(null);
        setReady(true);
      } catch (renderError) {
        if (cancelled) return;
        setError(
          renderError?.message
            ? String(renderError.message).split("\n")[0]
            : "This diagram could not be rendered.",
        );
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [code, theme, reactId]);

  useEffect(() => {
    if (!svg) return undefined;
    const canvas = isExpanded
      ? expandedCanvasRef.current
      : canvasRef.current;
    if (!canvas) return undefined;
    const measure = () => {
      setContainerWidth(canvas.clientWidth);
      const svgElement = canvas.querySelector("svg");
      if (!svgElement) return;
      const viewBox = svgElement.getAttribute("viewBox") || "";
      const width = svgElement.getAttribute("width") || "";
      const height = svgElement.getAttribute("height") || "";
      const measured = parseSvgDimensions({ viewBox, width, height });
      setNatural((current) =>
        measured.width > 0 && measured.height > 0 ? measured : current,
      );
    };
    measure();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(canvas);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [isExpanded, svg]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isExpanded && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    } else if (!isExpanded && dialog.open) {
      dialog.close();
    }
  }, [isExpanded]);

  useEffect(() => {
    if (!isExpanded) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isExpanded]);

  const fitZoom = useMemo(
    () => fitMermaidZoom(natural.width, containerWidth),
    [natural.width, containerWidth],
  );
  const effectiveZoom = zoomOverride ?? fitZoom;
  const large = isLargeMermaidDiagram({
    width: natural.width,
    height: natural.height,
    containerWidth,
  });

  const zoomOut = useCallback(() => {
    setZoomOverride((current) => stepMermaidZoom(current ?? effectiveZoom, -1));
  }, [effectiveZoom]);

  const zoomIn = useCallback(() => {
    setZoomOverride((current) => stepMermaidZoom(current ?? effectiveZoom, 1));
  }, [effectiveZoom]);

  const zoomToActual = useCallback(() => {
    setZoomOverride(1);
  }, []);

  const zoomToFit = useCallback(() => {
    setZoomOverride(null);
  }, []);

  const resetGesture = useCallback(() => {
    pointersRef.current.clear();
    pinchStartRef.current = { distance: 0, zoom: 1 };
  }, []);

  const handleGesturePointerDown = useCallback((event) => {
    if (event.pointerType !== "touch") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointersRef.current.size === 2) {
      const points = Array.from(pointersRef.current.values());
      const distance = Math.hypot(
        points[1].x - points[0].x,
        points[1].y - points[0].y,
      );
      pinchStartRef.current = {
        distance,
        zoom: effectiveZoom,
      };
    }
  }, [effectiveZoom]);

  const handleGesturePointerMove = useCallback((event) => {
    if (
      event.pointerType !== "touch" ||
      !pointersRef.current.has(event.pointerId)
    ) {
      return;
    }
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointersRef.current.size !== 2) return;
    event.preventDefault();
    const points = Array.from(pointersRef.current.values());
    const distance = Math.hypot(
      points[1].x - points[0].x,
      points[1].y - points[0].y,
    );
    setZoomOverride(
      pinchMermaidZoom(
        pinchStartRef.current.zoom,
        pinchStartRef.current.distance,
        distance,
      ),
    );
  }, []);

  const handleGesturePointerEnd = useCallback((event) => {
    if (event.pointerType !== "touch") return;
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = { distance: 0, zoom: 1 };
    }
  }, []);

  const openExpanded = useCallback(() => {
    setIsExpanded(true);
  }, []);

  const closeExpanded = useCallback(() => {
    resetGesture();
    setIsExpanded(false);
    dialogRef.current?.close();
    expandButtonRef.current?.focus();
  }, [resetGesture]);

  const renderToolbar = useCallback(
    (expanded = false) => (
      <div
        className="mermaid-toolbar"
        role="toolbar"
        aria-label="Diagram zoom and pan controls"
      >
        <span className="mermaid-toolbar-label">Diagram</span>
        <div className="mermaid-toolbar-group">
          {(large || expanded) && (
            <>
              <button
                type="button"
                className="mermaid-tool-button"
                aria-label="Zoom out"
                title="Zoom out"
                onClick={zoomOut}
                disabled={effectiveZoom <= 0.2}
              >
                <Minus size={13} aria-hidden="true" />
              </button>
              <span className="mermaid-zoom-value" aria-live="polite">
                {formatMermaidZoom(effectiveZoom)}
              </span>
              <button
                type="button"
                className="mermaid-tool-button"
                aria-label="Zoom in"
                title="Zoom in"
                onClick={zoomIn}
                disabled={effectiveZoom >= 4}
              >
                <Plus size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`mermaid-tool-button mermaid-tool-text ${zoomOverride === null ? "active" : ""}`}
                aria-pressed={zoomOverride === null}
                title="Fit diagram width"
                onClick={zoomToFit}
              >
                <ArrowsOut size={13} aria-hidden="true" /> Fit
              </button>
              <button
                type="button"
                className={`mermaid-tool-button mermaid-tool-text ${zoomOverride === 1 ? "active" : ""}`}
                aria-pressed={zoomOverride === 1}
                title="Show at original size"
                onClick={zoomToActual}
              >
                100%
              </button>
            </>
          )}
          {expanded ? (
            <button
              ref={closeButtonRef}
              type="button"
              className="mermaid-tool-button mermaid-tool-text"
              title="Close expanded diagram"
              onClick={closeExpanded}
            >
              <CornersIn size={13} aria-hidden="true" /> Close
            </button>
          ) : (
            <button
              ref={expandButtonRef}
              type="button"
              className="mermaid-tool-button mermaid-tool-text"
              title="Expand diagram"
              onClick={openExpanded}
            >
              <CornersOut size={13} aria-hidden="true" /> Expand
            </button>
          )}
        </div>
      </div>
    ),
    [
      closeExpanded,
      effectiveZoom,
      large,
      openExpanded,
      zoomIn,
      zoomOut,
      zoomToActual,
      zoomToFit,
      zoomOverride,
    ],
  );

  if (error) {
    return (
      <figure className="mermaid-figure mermaid-error" {...rest}>
        <figcaption>
          Mermaid diagram could not be rendered: {error}
        </figcaption>
        <pre>
          <code>{code}</code>
        </pre>
      </figure>
    );
  }

  const canvasStyle =
    natural.width > 0 && natural.height > 0
      ? {
          width: `${Math.max(1, Math.round(natural.width * effectiveZoom))}px`,
          height: `${Math.max(1, Math.round(natural.height * effectiveZoom))}px`,
        }
      : undefined;

  return (
    <>
      <figure
        className={`mermaid-figure ${large ? "is-large" : ""}`.trim()}
        aria-label="Mermaid diagram"
        {...rest}
        aria-busy={!ready}
      >
        {svg ? (
          <>
            {large ? (
              renderToolbar()
            ) : (
              <button
                ref={expandButtonRef}
                type="button"
                className="mermaid-expand-button"
                aria-label="Expand Mermaid diagram"
                title="Expand diagram"
                onClick={openExpanded}
              >
                <CornersOut size={15} aria-hidden="true" />
              </button>
            )}
            <div
              ref={canvasRef}
              className={`mermaid-canvas ${large ? "is-scrollable" : ""}`.trim()}
              tabIndex={large ? 0 : undefined}
              role={large ? "group" : undefined}
              aria-label={
                large
                  ? "Scrollable Mermaid diagram. Scroll or use the zoom controls to explore it."
                  : undefined
              }
              onPointerDown={handleGesturePointerDown}
              onPointerMove={handleGesturePointerMove}
              onPointerUp={handleGesturePointerEnd}
              onPointerCancel={handleGesturePointerEnd}
              onLostPointerCapture={handleGesturePointerEnd}
            >
              <div
                className="mermaid-svg"
                style={large ? canvasStyle : undefined}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </div>
          </>
        ) : (
          <div className="mermaid-placeholder" aria-live="polite">
            Rendering diagram…
          </div>
        )}
      </figure>
      <dialog
        ref={dialogRef}
        className="mermaid-dialog"
        aria-label="Expanded Mermaid diagram"
        onCancel={(event) => {
          event.preventDefault();
          closeExpanded();
        }}
        onClose={() => setIsExpanded(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeExpanded();
        }}
      >
        <div className="mermaid-dialog-frame">
          {renderToolbar(true)}
          <div
            ref={expandedCanvasRef}
            className="mermaid-canvas mermaid-dialog-canvas is-scrollable"
            tabIndex={0}
            role="group"
            aria-label="Expanded Mermaid diagram. Scroll or use the zoom controls to explore it."
            onPointerDown={handleGesturePointerDown}
            onPointerMove={handleGesturePointerMove}
            onPointerUp={handleGesturePointerEnd}
            onPointerCancel={handleGesturePointerEnd}
            onLostPointerCapture={handleGesturePointerEnd}
          >
            <div
              className="mermaid-svg"
              style={canvasStyle}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
