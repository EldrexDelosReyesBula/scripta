"use client";

import { useEffect, useId, useRef, useState } from "react";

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

// Render a mermaid code block to SVG on the client.
export default function MermaidDiagram({ code, ...rest }) {
  const reactId = useId();
  const renderCounter = useRef(0);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("default");
  const [ready, setReady] = useState(false);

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
          flowchart: { htmlLabels: false, useMaxWidth: true },
          sequence: { useMaxWidth: true },
          gantt: { useMaxWidth: true },
          journey: { useMaxWidth: true },
          class: { useMaxWidth: true },
          state: { useMaxWidth: true },
          er: { useMaxWidth: true },
        });
        renderCounter.current += 1;
        const id = `scripta-mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${renderCounter.current}`;
        const result = await mermaid.render(id, String(code ?? "").trim());
        if (cancelled) return;
        setSvg(result.svg);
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

  return (
    <figure
      className="mermaid-figure"
      aria-label="Mermaid diagram"
      {...rest}
      aria-busy={!ready}
    >
      {svg ? (
        <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="mermaid-placeholder" aria-live="polite">
          Rendering diagram…
        </div>
      )}
    </figure>
  );
}
