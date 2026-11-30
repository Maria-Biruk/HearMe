import { useEffect, useRef } from "react";
import { t } from "../i18n";
import { DEFAULT_SETTINGS, clampSize } from "../settings";

function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function CloseIcon() {
  return <Icon><path d="m6 6 12 12M18 6 6 18"></path></Icon>;
}

function SystemIcon() {
  return <Icon><rect x="3" y="4" width="18" height="13" rx="2"></rect><path d="M8 21h8M12 17v4"></path></Icon>;
}

function SunIcon() {
  return <Icon><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"></path></Icon>;
}

function MoonIcon() {
  return <Icon><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"></path></Icon>;
}

function ResetIcon() {
  return <Icon><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path></Icon>;
}

const THEMES = [
  { id: "system", key: "themeSystem", icon: <SystemIcon /> },
  { id: "light", key: "themeLight", icon: <SunIcon /> },
  { id: "dark", key: "themeDark", icon: <MoonIcon /> },
];

export default function SettingsPanel({
  open,
  settings,
  onChange,
  onReset,
  onClose,
  closeRef,
  returnRef,
}) {
  const panelRef = useRef(null);
  const lang = settings.language;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = panelRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [tabindex="0"]',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      returnRef.current?.focus();
    };
  }, [open, closeRef, returnRef, onClose]);

  return (
    <section
      ref={panelRef}
      id="settingsPanel"
      className="settings"
      hidden={!open}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settingsTitle"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="settings-card">
        <header className="settings-head">
          <div className="settings-title-group">
            <p className="eyebrow">{t("settingsEyebrow", lang)}</p>
            <h2 id="settingsTitle">{t("settings", lang)}</h2>
            <p>{t("settingsSubtitle", lang)}</p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            ref={closeRef}
            aria-label={t("close", lang)}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="settings-body">
          <div className="settings-grid">
            <section className="setting-card">
              <div className="setting-heading">
                <span className="setting-number" aria-hidden="true">01</span>
                <h3>{t("appearance", lang)}</h3>
              </div>
              <p className="field-label">{t("themeLabel", lang)}</p>
              <div className="segment theme-segment" role="radiogroup" aria-label={t("themeLabel", lang)}>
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
              <div className="setting-heading">
                <span className="setting-number" aria-hidden="true">02</span>
                <h3 id="textSizeLabel">{t("textSize", lang)}</h3>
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

            <section className="setting-card setting-card-wide">
              <div className="setting-heading">
                <span className="setting-number" aria-hidden="true">03</span>
                <h3>{t("preferences", lang)}</h3>
              </div>
              <div className="toggle-list">
                <div className="switch-row">
                  <div className="switch-copy">
                    <span id="vibrationLabel">{t("vibration", lang)}</span>
                    <p>{t("vibrationDescription", lang)}</p>
                  </div>
                  <button
                    type="button"
                    className="switch"
                    role="switch"
                    aria-checked={settings.vibration}
                    aria-labelledby="vibrationLabel"
                    onClick={() => onChange({ vibration: !settings.vibration })}
                  >
                    <span className="switch-track" aria-hidden="true"><span className="switch-knob"></span></span>
                    <span className="switch-word">{settings.vibration ? t("on", lang) : t("off", lang)}</span>
                  </button>
                </div>
                <div className="switch-row">
                  <div className="switch-copy">
                    <span id="contrastLabel">{t("highContrast", lang)}</span>
                    <p>{t("contrastDescription", lang)}</p>
                  </div>
                  <button
                    type="button"
                    className="switch"
                    role="switch"
                    aria-checked={settings.highContrast}
                    aria-labelledby="contrastLabel"
                    onClick={() => onChange({ highContrast: !settings.highContrast })}
                  >
                    <span className="switch-track" aria-hidden="true"><span className="switch-knob"></span></span>
                    <span className="switch-word">{settings.highContrast ? t("on", lang) : t("off", lang)}</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          <div className="settings-footer">
            <p className="speech-line">
              <Icon><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"></path></Icon>
              <span>{t("speechLine", lang)}</span>
            </p>
            <button type="button" className="reset" onClick={() => onReset({ ...DEFAULT_SETTINGS })}>
              <ResetIcon />
              <span>{t("reset", lang)}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
