"use client";

import { useState } from "react";
import {
  CircleHalf as Contrast,
  DownloadSimple,
  Monitor,
  Moon,
  Sun,
  UploadSimple,
} from "@phosphor-icons/react";
import ModalFrame from "./ModalFrame.jsx";

const THEMES = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

function PreferenceToggle({ checked, onChange, title, description }) {
  return (
    <label className="preference-toggle">
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="switch-track" aria-hidden="true"><i /></span>
    </label>
  );
}

export default function PreferencesDialog({
  preferences,
  onChange,
  onDownloadBackup,
  onImportBackup,
  onClose,
}) {
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState("");
  const [backupError, setBackupError] = useState("");

  async function handleDownloadBackup() {
    if (!onDownloadBackup || backupBusy) return;
    setBackupBusy(true);
    setBackupError("");
    setBackupMessage("");
    try {
      const message = await onDownloadBackup();
      if (message) setBackupMessage(message);
    } catch (error) {
      setBackupError(error?.message || "The backup could not be downloaded.");
    } finally {
      setBackupBusy(false);
    }
  }

  async function handleImportBackup(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file || !onImportBackup || backupBusy) return;
    setBackupBusy(true);
    setBackupError("");
    setBackupMessage("");
    try {
      const message = await onImportBackup(file);
      if (message) setBackupMessage(message);
    } catch (error) {
      setBackupError(error?.message || "This backup could not be imported.");
    } finally {
      input.value = "";
      setBackupBusy(false);
    }
  }

  return (
    <ModalFrame
      title="Preferences"
      description="Tune Scripta for comfort and focus. Your choices stay on this device."
      onClose={onClose}
      className="preferences-dialog"
    >
      <div className="preference-section">
        <h3>Appearance</h3>
        <div className="theme-picker" role="group" aria-label="Color theme">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              className={preferences.theme === value ? "active" : ""}
              aria-pressed={preferences.theme === value}
              onClick={() => onChange({ theme: value })}
            >
              <Icon size={15} />{label}
            </button>
          ))}
        </div>
      </div>

      <div className="preference-section">
        <label className="font-size-label" htmlFor="editor-font-size">
          <span>
            <strong>Writing size</strong>
            <small>Changes the editor and reading preview.</small>
          </span>
          <output htmlFor="editor-font-size">{preferences.fontSize}px</output>
        </label>
        <input
          id="editor-font-size"
          className="font-size-range"
          type="range"
          min="16"
          max="24"
          step="1"
          value={preferences.fontSize}
          onChange={(event) => onChange({ fontSize: Number(event.target.value) })}
        />
        <div className="range-labels"><span>Smaller</span><span>Larger</span></div>
      </div>

      <div className="preference-section">
        <h3>Writing aids</h3>
        <PreferenceToggle
          checked={preferences.inlineChanges !== false}
          onChange={(event) => onChange({ inlineChanges: event.target.checked })}
          title="Inline change notes"
          description="Highlight edited blocks and show word-change cards in the editor. Turn off to keep the editor plain."
        />
      </div>

      <div className="preference-section">
        <h3>Comfort and clarity</h3>
        <PreferenceToggle
          checked={preferences.highContrast}
          onChange={(event) => onChange({ highContrast: event.target.checked })}
          title="Higher contrast"
          description="Increase text and border contrast."
        />
        <PreferenceToggle
          checked={preferences.readingSpacing}
          onChange={(event) => onChange({ readingSpacing: event.target.checked })}
          title="Roomier reading"
          description="Add a little more line and letter spacing."
        />
        <PreferenceToggle
          checked={preferences.reduceMotion}
          onChange={(event) => onChange({ reduceMotion: event.target.checked })}
          title="Reduce motion"
          description="Turn off non-essential interface transitions."
        />
      </div>

      <div className="preference-section">
        <h3>Backup and restore</h3>
        <p className="preference-note">
          Download every draft, trashed draft, saved version, and preference in one
          file. Import a Scripta backup to bring the data back on this device.
        </p>
        <div className="preference-actions">
          <button
            type="button"
            className="button button-outline"
            onClick={handleDownloadBackup}
            disabled={backupBusy || !onDownloadBackup}
          >
            <DownloadSimple size={15} /> Download backup
          </button>
          <label
            className={`button button-outline backup-import-button ${backupBusy ? "is-disabled" : ""}`.trim()}
          >
            <UploadSimple size={15} /> Import backup
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportBackup}
              disabled={backupBusy || !onImportBackup}
            />
          </label>
        </div>
        {backupMessage && (
          <p className="backup-feedback" role="status">{backupMessage}</p>
        )}
        {backupError && (
          <p className="backup-feedback is-error" role="alert">{backupError}</p>
        )}
      </div>

      <div className="preferences-footnote">
        <Contrast size={15} />
        <p>These controls affect the Scripta interface, not the Markdown you write.</p>
      </div>
    </ModalFrame>
  );
}
