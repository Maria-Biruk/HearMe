import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { fetchHealth } from "../services/api";
import CaptionDisplay from "../components/CaptionDisplay";
import QuickReplies from "../components/QuickReplies";
import Microphone from "../components/Microphone";
import SettingsPanel, { useFocusOnOpen } from "../components/SettingsPanel";

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.49.49 0 0 0 .12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
    </svg>
  );
}

export default function Home({ settings, onSettings }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [activePack, setActivePack] = useState("general");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [status, setStatus] = useState({ kind: "empty" });

  const settingsRef = useRef(settings);
  const gearRef = useRef(null);
  const closeRef = useRef(null);
  settingsRef.current = settings;
  const lang = settings.language;

  useEffect(() => {
    let cancelled = false;
    fetchHealth().catch(() => {
      if (!cancelled) setStatus({ kind: "key", key: "healthFail", error: true });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") setSettingsOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useFocusOnOpen(settingsOpen, closeRef, gearRef);

  function patchSettings(patch) {
    onSettings({ ...settingsRef.current, ...patch });
  }

  function addMessage(kind, text) {
    const value = String(text || "").trim();
    if (!value) return;
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), kind, text: value, at: new Date().toISOString() }
    ]);
  }

  function sendDraft(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    addMessage("typed", value);
    setDraft("");
  }

  const statusText = status.kind === "empty"
    ? ""
    : status.kind === "raw"
      ? status.text
      : t(status.key, lang);

  return (
    <>
      <div className="app" inert={settingsOpen ? true : undefined}>
        <header className="header">
          <div className="brand-lockup">
            <span className="mark" aria-hidden="true">
              <img src="/logo.png" alt="" />
            </span>
            <h1 className="brand">{t("appName", lang)}</h1>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="header-btn"
              aria-expanded={settingsOpen}
              aria-controls="settingsPanel"
              aria-label={t("settings", lang)}
              ref={gearRef}
              onClick={() => setSettingsOpen(true)}
            >
              <GearIcon />
            </button>
          </div>
        </header>

        <p className={status.error ? "status is-error" : "status"} role="status" hidden={!statusText}>
          {statusText}
        </p>

        <CaptionDisplay
          messages={messages}
          language={lang}
          onSayAgain={() => addMessage("typed", t("sayAgainText", settingsRef.current.language))}
        />

        <div className="dock">
          <QuickReplies
            language={lang}
            activePack={activePack}
            onPackChange={setActivePack}
            onReply={(phrase) => addMessage("typed", phrase)}
          />
          <form className="composer" onSubmit={sendDraft}>
            <label className="visually-hidden" htmlFor="replyInput">{t("replyLabel", lang)}</label>
            <input
              id="replyInput"
              type="text"
              enterKeyHint="send"
              autoComplete="off"
              placeholder={t("replyPlaceholder", lang)}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" className="send">{t("send", lang)}</button>
            <Microphone
              language={lang}
              vibration={settings.vibration}
              serverError={t("serverError", lang)}
              onStatus={setStatus}
              onCaption={(text) => addMessage("spoken", text)}
            />
          </form>
        </div>
      </div>

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        onChange={patchSettings}
        onReset={onSettings}
        onClose={() => setSettingsOpen(false)}
        closeRef={closeRef}
      />
    </>
  );
}
