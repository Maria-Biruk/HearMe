import { useEffect, useRef } from "react";
import { t } from "../i18n";
import { DEFAULT_SETTINGS, clampSize } from "../settings";

function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

function CloseIcon() {
  return (
    <Icon>
      <path d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4z" />
    </Icon>
  );
}

function SystemIcon() {
  return (
    <Icon>
      <path d="M4 6.2A1.8 1.8 0 0 1 5.8 4.4h12.4A1.8 1.8 0 0 1 20 6.2v8.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 14.4V6.2zM9 18.2h6v1.2a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-1.2z" />
    </Icon>
  );
}

function SunIcon() {
  return (
    <Icon>
      <path d="M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zM12 2.4a1 1 0 0 1 1 1V5a1 1 0 1 1-2 0V3.4a1 1 0 0 1 1-1zm0 15.2a1 1 0 0 1 1 1v1.6a1 1 0 1 1-2 0V18.6a1 1 0 0 1 1-1zM3.4 11a1 1 0 0 0 0 2H5a1 1 0 1 0 0-2H3.4zm14.2 0a1 1 0 1 0 0 2h1.6a1 1 0 1 0 0-2h-1.6zM6.05 5.34a1 1 0 0 1 1.41 0l1.13 1.13a1 1 0 1 1-1.41 1.41L6.05 6.75a1 1 0 0 1 0-1.41zm9.36 9.36a1 1 0 0 1 1.41 0l1.13 1.13a1 1 0 1 1-1.41 1.41l-1.13-1.13a1 1 0 0 1 0-1.41zM6.05 18.66a1 1 0 0 1 0-1.41l1.13-1.13a1 1 0 1 1 1.41 1.41l-1.13 1.13a1 1 0 0 1-1.41 0zm10.77-10.77a1 1 0 0 1 0-1.41l1.13-1.13a1 1 0 1 1 1.41 1.41l-1.13 1.13a1 1 0 0 1-1.41 0z" />
    </Icon>
  );
}

function MoonIcon() {
  return (
    <Icon>
      <path d="M14.2 3.2a8.4 8.4 0 1 0 6.6 13.1A7.2 7.2 0 0 1 14.2 3.2z" />
    </Icon>
  );
}

function TypeIcon() {
  return (
    <Icon>
      <path d="M4.5 6.2V4.5h15v1.7h-6.1V19.5h-2.8V6.2H4.5z" />
    </Icon>
  );
}

function VibrateIcon() {
  return (
    <Icon>
      <path d="M8 5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5v13A1.5 1.5 0 0 1 14.5 20h-5A1.5 1.5 0 0 1 8 18.5v-13zM4.3 8.2a1 1 0 0 1 1.4 1.4L4.9 10.4a1 1 0 0 1-1.4-1.4l.8-.8zm0 7.6a1 1 0 0 1-1.4 0l-.8-.8a1 1 0 1 1 1.4-1.4l.8.8a1 1 0 0 1 0 1.4zM18.3 8.2a1 1 0 0 1 1.4 0l.8.8a1 1 0 0 1-1.4 1.4l-.8-.8a1 1 0 0 1 0-1.4zm0 6.2 0.8.8a1 1 0 0 1-1.4 1.4l-.8-.8a1 1 0 0 1 1.4-1.4z" />
    </Icon>
  );
}

function ContrastIcon() {
  return (
    <Icon>
      <path d="M12 3a9 9 0 1 0 0 18V3z" />
    </Icon>
  );
}

function MicNoteIcon() {
  return (
    <Icon>
      <path d="M12 14.2a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5.2a3 3 0 0 0 3 3zm5.2-3a5.2 5.2 0 0 1-4.2 5.1V19h2.2a1 1 0 1 1 0 2H8.8a1 1 0 1 1 0-2H11v-2.7A5.2 5.2 0 0 1 6.8 11.2a1 1 0 1 1 2 0 3.2 3.2 0 0 0 6.4 0 1 1 0 1 1 2 0z" />
    </Icon>
  );
}

function ResetIcon() {
  return (
    <Icon>
      <path d="M12 5.2V2.4L7.6 6.2 12 10V7.2a5 5 0 1 1-4.7 6.6 1 1 0 1 0-1.9.6A7 7 0 1 0 12 5.2z" />
    </Icon>
  );
}

const THEMES = [
  { id: "system", key: "themeSystem", icon: <SystemIcon /> },
  { id: "light", key: "themeLight", icon: <SunIcon /> },
  { id: "dark", key: "themeDark", icon: <MoonIcon /> }
];

export default function SettingsPanel({ open, settings, onChange, onReset, onClose, closeRef }) {
  const lang = settings.language;

  return (
    <section
      id="settingsPanel"
      className="settings"
      hidden={!open}
      aria-labelledby="settingsTitle"
      aria-hidden={!open}
    >
      <div className="settings-head">
        <h2 id="settingsTitle">{t("settings", lang)}</h2>
        <button type="button" className="header-btn" onClick={onClose} ref={closeRef} aria-label={t("close", lang)}>
          <CloseIcon />
        </button>
      </div>
      <div className="settings-body">
        <section className="setting-card">
        <div className="setting-title">
          <span className="setting-glyph" aria-hidden="true"><SystemIcon /></span>
          <p className="field-label">{t("themeLabel", lang)}</p>
        </div>
        <div className="segment" role="radiogroup" aria-label={t("themeLabel", lang)}>
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={settings.theme === item.id}
              onClick={() => onChange({ theme: item.id })}
            >
              <span className="choice-icon" aria-hidden="true">{item.icon}</span>
              <span className="choice-label">{t(item.key, lang)}</span>
            </button>
          ))}
        </div>
        </section>

        <section className="setting-card">
        <div className="setting-title">
          <span className="setting-glyph" aria-hidden="true"><TypeIcon /></span>
          <p className="field-label" id="textSizeLabel">{t("textSize", lang)}</p>
        </div>
        <div className="size-row">
          <span className="size-mark" aria-hidden="true">A</span>
          <input
            type="range"
            min="1.2"
            max="4"
            step="0.1"
            value={settings.textSize}
            aria-labelledby="textSizeLabel"
            onChange={(event) => onChange({ textSize: clampSize(event.target.value) })}
          />
          <span className="size-mark is-large" aria-hidden="true">A</span>
          <span className="size-value">{settings.textSize.toFixed(1)}</span>
        </div>
        <p className="preview">{t("previewText", lang)}</p>
        </section>

        <section className="setting-card">
        <div className="switch-row">
          <span className="switch-copy">
            <span className="setting-glyph" aria-hidden="true"><VibrateIcon /></span>
            <span id="vibrationLabel">{t("vibration", lang)}</span>
          </span>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={settings.vibration}
            aria-labelledby="vibrationLabel"
            onClick={() => onChange({ vibration: !settings.vibration })}
          >
            <span className="switch-track" aria-hidden="true"><span className="switch-knob" /></span>
            <span className="switch-word">{settings.vibration ? t("on", lang) : t("off", lang)}</span>
          </button>
        </div>

        <div className="switch-row">
          <span className="switch-copy">
            <span className="setting-glyph" aria-hidden="true"><ContrastIcon /></span>
            <span id="contrastLabel">{t("highContrast", lang)}</span>
          </span>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={settings.highContrast}
            aria-labelledby="contrastLabel"
            onClick={() => onChange({ highContrast: !settings.highContrast })}
          >
            <span className="switch-track" aria-hidden="true"><span className="switch-knob" /></span>
            <span className="switch-word">{settings.highContrast ? t("on", lang) : t("off", lang)}</span>
          </button>
        </div>
        </section>

        <p className="speech-line">
          <span className="setting-glyph" aria-hidden="true"><MicNoteIcon /></span>
          <span>{t("speechLine", lang)}</span>
        </p>
        <button type="button" className="reset" onClick={() => onReset({ ...DEFAULT_SETTINGS })}>
          <span className="choice-icon" aria-hidden="true"><ResetIcon /></span>
          <span>{t("reset", lang)}</span>
        </button>
      </div>
    </section>
  );
}

export function useFocusOnOpen(open, closeRef, returnRef) {
  const hasOpened = useRef(false);

  useEffect(() => {
    if (open) {
      hasOpened.current = true;
      closeRef.current?.focus();
      return;
    }
    if (hasOpened.current) returnRef.current?.focus();
  }, [open, closeRef, returnRef]);
}
