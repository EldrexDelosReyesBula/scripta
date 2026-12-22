export const MERMAID_LARGE_WIDTH = 780;
export const MERMAID_LARGE_HEIGHT = 520;
export const MERMAID_MIN_ZOOM = 0.2;
export const MERMAID_MAX_ZOOM = 4;

function toPositiveNumber(value) {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

// Read the intrinsic drawing dimensions from an SVG viewBox or width/height pair.
export function parseSvgDimensions(attributes = {}) {
  const viewBox = String(attributes.viewBox ?? attributes.viewbox ?? "").trim();
  if (viewBox) {
    const parts = viewBox.split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3] };
    }
  }
  const width = toPositiveNumber(attributes.width);
  const height = toPositiveNumber(attributes.height);
  if (width && height) return { width, height };
  return { width: 0, height: 0 };
}

export function clampMermaidZoom(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MERMAID_MAX_ZOOM, Math.max(MERMAID_MIN_ZOOM, number));
}

// Fit a diagram to the available width while keeping very wide diagrams usable.
export function fitMermaidZoom(naturalWidth, containerWidth) {
  const width = Number(naturalWidth);
  const available = Number(containerWidth);
  if (!Number.isFinite(width) || width <= 0) return 1;
  if (!Number.isFinite(available) || available <= 0) return 1;
  const padding = 24;
  const usable = Math.max(120, available - padding);
  const scale = usable / width;
  if (scale >= 1) return 1;
  return clampMermaidZoom(Math.max(scale, 0.28));
}

export function isLargeMermaidDiagram({ width = 0, height = 0, containerWidth = 0 } = {}) {
  if (width > MERMAID_LARGE_WIDTH || height > MERMAID_LARGE_HEIGHT) return true;
  if (containerWidth > 0 && width > containerWidth * 1.15) return true;
  return false;
}

export function stepMermaidZoom(currentZoom, direction, step = 1.25) {
  const factor = Number(step) > 1 ? Number(step) : 1.25;
  const multiplier = direction > 0 ? factor : 1 / factor;
  return clampMermaidZoom((Number(currentZoom) || 1) * multiplier);
}

export function pinchMermaidZoom(
  startZoom,
  startDistance,
  currentDistance,
) {
  const zoom = clampMermaidZoom(startZoom);
  const start = Number(startDistance);
  const current = Number(currentDistance);
  if (
    !Number.isFinite(start) ||
    start <= 0 ||
    !Number.isFinite(current) ||
    current <= 0
  ) {
    return zoom;
  }
  return clampMermaidZoom(zoom * (current / start));
}

export function formatMermaidZoom(zoom) {
  const value = clampMermaidZoom(zoom);
  const percent = Math.round(value * 100);
  return `${percent}%`;
}
