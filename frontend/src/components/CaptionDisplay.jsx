import { useEffect, useRef } from "react";
import { t } from "../i18n";

function formatTime(iso) {
  const date = new Date(iso);
  try {
    return date.toLocaleTimeString("am-ET", { hour: "numeric", minute: "2-digit" });
  } catch {
    return date.toLocaleTimeString();
  }
}

function VoiceOrbit({ listening }) {
  return (
    <div className={`voice-orbit${listening ? " is-listening" : ""}`} aria-hidden="true">
      <div className="orbit-ring orbit-ring-one"></div>
      <div className="orbit-ring orbit-ring-two"></div>
      <div className="voice-core">
        <div className="waveform">
          {Array.from({ length: 7 }, (_, index) => (
            <span className="wave-bar" key={index}></span>
          ))}
        </div>
      </div>
      <span className="orbit-spark spark-one"></span>
      <span className="orbit-spark spark-two"></span>
    </div>
  );
}

export default function CaptionDisplay({
  messages,
  language,
  flipped,
  recording,
  statusText,
  statusError,
  onSayAgain,
}) {
  const logRef = useRef(null);

  useEffect(() => {
    const element = logRef.current;
    if (!element) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      top: element.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages]);

  return (
    <section className="panel conversation-panel" aria-labelledby="conversationTitle">
      <div className="panel-header">
        <div className="panel-heading">
          <p className="eyebrow">HEARME WORKSPACE</p>
          <h2 id="conversationTitle">{t("conversationTitle", language)}</h2>
        </div>
        <div className="live-badge">
          <span className="status-dot" aria-hidden="true"></span>
          <span>{t("live", language)}</span>
        </div>
      </div>

      <p
        className={`status${statusError ? " is-error" : ""}`}
        role="status"
        hidden={!statusText}
      >
        {statusText}
      </p>

      <div
        ref={logRef}
        className={`conversation${flipped ? " flipped" : ""}`}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.length === 0 ? (
          <div className="empty-state">
            <VoiceOrbit listening={recording} />
            <div className="empty-copy">
              <h3>{t("emptyTitle", language)}</h3>
              <p className="empty-primary">{t("emptyHint", language)}</p>
              <p className="empty-description">{t("emptyDescription", language)}</p>
            </div>
            <div className="empty-tip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="3" width="6" height="11" rx="3"></rect>
                <path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"></path>
              </svg>
              <span>{t("micHint", language)}</span>
            </div>
          </div>
        ) : (
          <>
            <div className="conversation-day">
              <span>{t("today", language)}</span>
            </div>
            {messages.map((message) => {
              const spoken = message.kind === "spoken";
              return (
                <article
                  key={message.id}
                  className={`bubble ${spoken ? "spoken" : "typed"}`}
                >
                  <p className="meta">
                    <span>{spoken ? t("heard", language) : t("you", language)}</span>
                    <time dateTime={message.at}>{formatTime(message.at)}</time>
                  </p>
                  <p className="bubble-text">{message.text}</p>
                  {spoken ? (
                    <button type="button" className="say-again" onClick={onSayAgain}>
                      {t("sayAgain", language)}
                    </button>
                  ) : null}
                </article>
              );
            })}
          </>
        )}
      </div>
    </section>
  );
}
