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
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  async function loadFile(file) {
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

  function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    loadFile(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragOver(false);
    if (busy) return;
    const files = Array.from(event.dataTransfer?.files || []);
    const imageFile = files.find((file) => file.type?.startsWith("image/"));
    if (!imageFile) {
      setError("Drop an image file to add it.");
      return;
    }
    loadFile(imageFile);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedSrc = src.trim();
    if (!trimmedSrc) {
      setError("Choose an image or add an image link first.");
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

  const linkValue = src.startsWith("data:") ? "" : src;
  const hasLocalImage = src.startsWith("data:");

  return (
    <ModalFrame
      title="Insert image"
      description="Choose a local image or add a link. Local images stay in this document on your device."
      onClose={onClose}
      className="image-dialog"
    >
      <form className="image-form" onSubmit={handleSubmit}>
        <div
          className={`image-upload-area ${dragOver ? "drag-over" : ""}`.trim()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDragOver(false);
          }}
          onDrop={handleDrop}
        >
          <button
            type="button"
            className="image-upload-trigger"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
          >
            <UploadSimple size={20} aria-hidden="true" />
            <span>
              <strong>
                {busy
                  ? "Preparing image…"
                  : hasLocalImage
                    ? "Choose a different image"
                    : "Choose image"}
              </strong>
              <small>or drop a file here</small>
            </span>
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

        <details className="image-link-details">
          <summary>Use an image link instead</summary>
          <label className="image-field">
            <span>Image link</span>
            <input
              type="text"
              inputMode="url"
              value={linkValue}
              onChange={(event) => {
                setError("");
                setSrc(event.target.value);
              }}
              placeholder="https://example.com/photo.jpg"
              autoComplete="off"
              spellCheck="false"
            />
          </label>
        </details>

        {src && (
          <div className="image-preview">
            <img
              src={src}
              alt={alt || "Image preview"}
              width={width ? Number.parseInt(width, 10) : undefined}
              style={{
                maxWidth: "100%",
                width:
                  width && Number.isFinite(Number.parseInt(width, 10))
                    ? `${Number.parseInt(width, 10)}px`
                    : undefined,
                height: "auto",
              }}
            />
            <button
              type="button"
              className="button button-quiet image-remove-preview"
              onClick={() => {
                setSrc("");
                setError("");
              }}
            >
              Remove
            </button>
          </div>
        )}

        <details className="image-link-details image-options-details">
          <summary>Alt text and size (optional)</summary>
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
            You can resize or realign any image later by clicking it in Preview.
          </p>
        </details>

        {error && (
          <p className="image-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="button button-primary"
            disabled={busy || !src.trim()}
          >
            Insert image
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
