"use client";

import { useRef, useState } from "react";
import { UploadSimple } from "@phosphor-icons/react";
import ModalFrame from "../app/components/ModalFrame.jsx";
import { isAllowedImageUrl } from "../../lib/markdown-html.js";
import { readImageFile } from "./imageInput.js";

export default function ImageDialog({ onClose, onInsert }) {
  const [src, setSrc] = useState("");
  const [alt, setAlt] = useState("");
  const [width, setWidth] = useState("");
  const [align, setAlign] = useState("none");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef(null);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const image = await readImageFile(file);
      setSrc(image.src);
      setAlt((current) => current || image.alt);
    } catch (readError) {
      setError(readError.message);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedSrc = src.trim();
    if (!trimmedSrc) {
      setError("Add an image URL, paste one, or choose a local image file.");
      return;
    }
    if (!isAllowedImageUrl(trimmedSrc)) {
      setError("Use an http(s) link, a relative path, or a local image file.");
      return;
    }
    let parsedWidth = null;
    if (String(width).trim()) {
      parsedWidth = Number.parseInt(width, 10);
      if (!Number.isFinite(parsedWidth) || parsedWidth < 40 || parsedWidth > 2400) {
        setError("Width must be between 40 and 2400 pixels, or left blank for original size.");
        return;
      }
    }
    onInsert({
      src: trimmedSrc,
      alt: alt.trim() || "image",
      width: parsedWidth,
      height: null,
      align: align === "none" ? null : align,
    });
  }

  return (
    <ModalFrame
      title="Insert an image"
      description="Paste a copied image into the editor, drag an image file in, or add one here. Local images are embedded in this document and stay on your device."
      onClose={onClose}
      className="image-dialog"
    >
      <form className="image-form" onSubmit={handleSubmit}>
        <div className="image-form-row">
          <label className="image-field">
            <span>Image URL or data</span>
            <input
              type="text"
              value={src.startsWith("data:") ? "(local image embedded)" : src}
              onChange={(event) => {
                if (src.startsWith("data:")) {
                  setSrc(event.target.value);
                } else {
                  setSrc(event.target.value);
                }
              }}
              placeholder="https://example.com/photo.jpg"
              autoComplete="off"
              spellCheck="false"
              readOnly={src.startsWith("data:")}
            />
          </label>
          {src.startsWith("data:") && (
            <button
              type="button"
              className="button button-quiet image-clear-local"
              onClick={() => setSrc("")}
            >
              Remove local file
            </button>
          )}
          <button
            type="button"
            className="button button-outline image-upload-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
          >
            <UploadSimple size={15} /> {busy ? "Reading…" : "Choose local image"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Choose a local image file"
            onChange={handleFile}
          />
        </div>

        {src && (
          <div className="image-preview">
            <img
              src={src}
              alt={alt || "Image preview"}
              width={width ? Number.parseInt(width, 10) : undefined}
              style={{
                maxWidth: "100%",
                width: width && Number.isFinite(Number.parseInt(width, 10)) ? `${Number.parseInt(width, 10)}px` : undefined,
                height: "auto",
              }}
            />
          </div>
        )}

        <div className="image-form-grid">
          <label className="image-field">
            <span>Alt text</span>
            <input
              type="text"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder="Describe the image"
            />
          </label>
          <label className="image-field">
            <span>Width in pixels</span>
            <input
              type="number"
              min="40"
              max="2400"
              step="10"
              value={width}
              onChange={(event) => setWidth(event.target.value)}
              placeholder="Original"
            />
          </label>
          <label className="image-field">
            <span>Alignment</span>
            <select value={align} onChange={(event) => setAlign(event.target.value)}>
              <option value="none">Inline / default</option>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </div>

        <p className="image-form-hint">
          You can resize or realign any image later by hovering over it in the
          Preview or Split view.
        </p>
        {error && (
          <p className="image-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button button-primary" disabled={busy}>
            Insert image
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
