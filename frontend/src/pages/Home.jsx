import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { fetchHealth } from "../services/api";
import CaptionDisplay from "../components/CaptionDisplay";
import QuickReplies from "../components/QuickReplies";
import Microphone from "../components/Microphone";
import SettingsPanel from "../components/SettingsPanel";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"></path>
      </svg>
    </span>
  );
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4 3 8l4 4M3 8h12a4 4 0 0 1 4 4M17 20l4-4-4-4M21 16H9a4 4 0 0 1-4-4"></path>
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10"></path>
      <circle cx="16" cy="7" r="2"></circle>
      <circle cx="8" cy="17" r="2"></circle>
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6"></path>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4 4L19 6"></path>
    </svg>
  );
}

export default function Home({ settings, onSettings }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [activePack, setActivePack] = useState("general");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [recording, setRecording] = useState(false);
  const [connection, setConnection] = useState("connecting");
  const [status, setStatus] = useState({ kind: "empty" });
  const [toast, setToast] = useState("");
  const settingsRef = useRef(settings);
  const settingsButtonRef = useRef(null);
  const closeSettingsRef = useRef(null);
  const inputRef = useRef(null);
  const toastTimerRef = useRef(null);
  settingsRef.current = settings;
  const lang = settings.language;

  useEffect(() => {
    let cancelled = false;
    fetchHealth()
      .then((data) => {
        if (cancelled) return;
        setConnection("online");
        setStatus({
          kind: "key",
          key: data.model_configured ? "ready" : "demo",
          error: false,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setConnection("offline");
        setStatus({ kind: "key", key: "healthFail", error: true });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      const target = event.target;
      const isTyping = target instanceof HTMLElement && (
        target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName)
      );
      if (event.key === "/" && !isTyping && !settingsOpen) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [settingsOpen]);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  function patchSettings(patch) {
    onSettings({ ...settingsRef.current, ...patch });
  }

  function addMessage(kind, text) {
    const value = String(text || "").trim();
    if (!value) return;
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    setMessages((previous) => [
      ...previous,
      { id, kind, text: value, at: new Date().toISOString() },
    ]);
  }

  function sendDraft(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    addMessage("typed", value);
    setDraft("");
    inputRef.current?.focus();
  }

  function addPhrase(phrase) {
    addMessage("typed", phrase);
    setToast(t("phraseAdded", lang));
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2200);
  }

  const statusText = status.kind === "empty"
    ? ""
    : status.kind === "raw"
      ? status.text
      : t(status.key, lang);

  return (
    <>
      <div className="app-shell" inert={settingsOpen ? true : undefined}>
        <div className="ambient ambient-one" aria-hidden="true"></div>
        <div className="ambient ambient-two" aria-hidden="true"></div>

        <header className="topbar">
          <div className="brand-lockup">
            <BrandMark />
            <div className="brand-copy">
              <h1 className="brand">{t("appName", lang)}</h1>
              <p className="brand-tagline">{t("tagline", lang)}</p>
            </div>
          </div>

          <div className={`header-status is-${connection}`} title={statusText || t("voiceToText", lang)}>
            <span className="status-dot" aria-hidden="true"></span>
            <span>{t("voiceToText", lang)}</span>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="header-btn"
              aria-pressed={flipped}
              onClick={() => setFlipped((value) => !value)}
            >
              <FlipIcon />
              <span>{t("flip", lang)}</span>
            </button>
            <button
              ref={settingsButtonRef}
              type="button"
              className="icon-button settings-button"
              aria-expanded={settingsOpen}
              aria-controls="settingsPanel"
              aria-label={t("settings", lang)}
              onClick={() => setSettingsOpen(true)}
            >
              <SettingsIcon />
            </button>
          </div>
        </header>

        <main className="workspace">
          <CaptionDisplay
            messages={messages}
            language={lang}
            flipped={flipped}
            recording={recording}
            statusText={statusText}
            statusError={status.error}
            onSayAgain={() => addMessage("typed", t("sayAgainText", settingsRef.current.language))}
          />
          <QuickReplies
            language={lang}
            activePack={activePack}
            onPackChange={setActivePack}
            onReply={addPhrase}
          />
        </main>

        <div className="dock">
          <form className="composer" onSubmit={sendDraft}>
            <div className="composer-input">
              <label className="visually-hidden" htmlFor="replyInput">{t("replyLabel", lang)}</label>
              <input
                ref={inputRef}
                id="replyInput"
                type="text"
                enterKeyHint="send"
                autoComplete="off"
                placeholder={t("replyPlaceholder", lang)}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <kbd aria-hidden="true">Enter</kbd>
            </div>
            <button type="submit" className="send" disabled={!draft.trim()}>
              <span>{t("send", lang)}</span>
              <SendIcon />
            </button>
            <Microphone
              language={lang}
              vibration={settings.vibration}
              serverError={t("serverError", lang)}
              onStatus={setStatus}
              onCaption={(text) => addMessage("spoken", text)}
              onRecordingChange={setRecording}
            />
          </form>
        </div>
      </div>

      <div className={`toast${toast ? " is-visible" : ""}`} role="status" aria-live="polite">
        <CheckIcon />
        <span>{toast}</span>
      </div>

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        onChange={patchSettings}
        onReset={onSettings}
        onClose={closeSettings}
        closeRef={closeSettingsRef}
        returnRef={settingsButtonRef}
      />
    </>
  );
}
