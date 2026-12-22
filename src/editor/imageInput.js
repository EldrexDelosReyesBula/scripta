export const MAX_LOCAL_IMAGE_BYTES = 8 * 1024 * 1024;
export const PASTED_IMAGE_OPTIMIZE_BYTES = 220 * 1024;
export const PASTED_IMAGE_TARGET_BYTES = 360 * 1024;
export const PASTED_IMAGE_MAX_EDGE = 1600;
export const PASTED_IMAGE_MIN_EDGE = 640;
const OPTIMIZABLE_IMAGE_TYPES = /^image\/(?:png|jpe?g|webp)$/i;

export function isImageFile(file) {
  return Boolean(file && typeof file.type === "string" && file.type.startsWith("image/"));
}

export function filenameToAlt(name) {
  return String(name || "image")
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim() || "image";
}

function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("The image file could not be read."));
    reader.readAsDataURL(blob);
  });
}

async function loadImageSource(blob) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Fall back to an <img> decode below.
    }
  }
  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.decoding = "async";
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("The image could not be decoded."));
      image.src = objectUrl;
    });
    return image;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// Pick the next downscale edge when an encoded image exceeds the byte budget.
export function getNextOptimizationEdge(
  currentEdge,
  encodedBytes,
  targetBytes = PASTED_IMAGE_TARGET_BYTES,
  minEdge = PASTED_IMAGE_MIN_EDGE,
) {
  if (!encodedBytes || encodedBytes <= targetBytes) return null;
  if (!Number.isFinite(currentEdge) || currentEdge <= minEdge) return null;
  const ratio = Math.sqrt(targetBytes / encodedBytes);
  const factor = Math.min(0.9, Math.max(0.55, Number.isFinite(ratio) ? ratio : 0.75));
  return Math.max(minEdge, Math.round(currentEdge * factor));
}

function drawOptimizedCanvas(canvas, context, source, blob, width, height, edgeLimit) {
  const scale = Math.min(1, edgeLimit / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  if (/^image\/jpe?g$/i.test(blob.type || "")) {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, targetWidth, targetHeight);
  }
  context.drawImage(source, 0, 0, targetWidth, targetHeight);
  return { targetWidth, targetHeight };
}

// Downscale and re-encode copied images to a sensible byte budget before
// embedding them as data URLs. Adaptive scaling preserves detail for photos
// while shrinking worst-case noisy PNG screenshots that would otherwise turn
// into multi-megabyte Markdown source.
async function optimizeImageBlob(blob) {
  if (
    typeof document === "undefined" ||
    !fileFitsOptimization(blob) ||
    typeof HTMLCanvasElement === "undefined"
  ) {
    return null;
  }
  let source = null;
  try {
    source = await loadImageSource(blob);
    const width = source.width || source.naturalWidth || 0;
    const height = source.height || source.naturalHeight || 0;
    if (!width || !height) return null;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return null;

    let edgeLimit = Math.min(PASTED_IMAGE_MAX_EDGE, Math.max(width, height));
    let quality = 0.82;
    let best = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const { targetWidth, targetHeight } = drawOptimizedCanvas(
        canvas,
        context,
        source,
        blob,
        width,
        height,
        edgeLimit,
      );
      const optimized = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/webp", quality);
      });
      if (optimized && isImageFile(optimized)) {
        if (!best || optimized.size < best.size) best = optimized;
        if (optimized.size <= PASTED_IMAGE_TARGET_BYTES) break;
      }
      const nextEdge = getNextOptimizationEdge(
        Math.max(targetWidth, targetHeight),
        optimized?.size || 0,
      );
      if (!nextEdge) break;
      edgeLimit = nextEdge;
      quality = Math.max(0.62, quality - 0.04);
    }
    if (!best || best.size >= blob.size) return null;
    return best;
  } catch {
    return null;
  } finally {
    source?.close?.();
  }
}

function fileFitsOptimization(blob) {
  return (
    Boolean(blob) &&
    OPTIMIZABLE_IMAGE_TYPES.test(blob.type || "") &&
    blob.size > PASTED_IMAGE_OPTIMIZE_BYTES
  );
}

export async function readImageFile(file) {
  if (!isImageFile(file)) {
    throw new Error("Only image files can be inserted.");
  }
  if (file.size > MAX_LOCAL_IMAGE_BYTES) {
    throw new Error(
      "That image is larger than 8 MB. Use a smaller file or paste an image URL instead.",
    );
  }
  const alt = filenameToAlt(file.name);
  const optimized = await optimizeImageBlob(file);
  if (optimized) {
    const src = await readBlobAsDataUrl(optimized);
    return { src, alt, size: optimized.size, optimized: true };
  }
  const src = await readBlobAsDataUrl(file);
  return { src, alt, size: file.size };
}

// Keep remote image links as-is, but compress oversized embedded data URLs.
export async function normalizePastedImageSource(src, alt = "pasted image") {
  const value = String(src ?? "").trim();
  if (
    !/^data:image\//i.test(value) ||
    value.length <= PASTED_IMAGE_OPTIMIZE_BYTES * 1.4
  ) {
    return { src: value, alt };
  }
  try {
    const response = await fetch(value);
    const blob = await response.blob();
    if (!isImageFile(blob) || blob.size <= PASTED_IMAGE_OPTIMIZE_BYTES) {
      return { src: value, alt };
    }
    const file = new File([blob], "pasted-image", { type: blob.type });
    const optimized = await optimizeImageBlob(file);
    if (optimized) {
      return { src: await readBlobAsDataUrl(optimized), alt };
    }
  } catch {
    // Keep the original data URL if the browser cannot re-encode it.
  }
  return { src: value, alt };
}

export async function readFirstImageFile(fileList) {
  const files = Array.from(fileList || []);
  const image = files.find(isImageFile);
  if (!image) return null;
  return readImageFile(image);
}
