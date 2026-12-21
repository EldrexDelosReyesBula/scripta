"use client";

import { CircleHalf as Contrast, Monitor, Moon, Sun } from "@phosphor-icons/react";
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

export default function PreferencesDialog({ preferences, onChange, onClose }) {
  return (
    <ModalFrame
      title="Reading preferences"
      description="Adjust the page for your eyes. Your choices stay on this device."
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

      <div className="preferences-footnote">
        <Contrast size={15} />
        <p>These controls affect the Scripta interface, not the Markdown you write.</p>
      </div>
    </ModalFrame>
  );
}
