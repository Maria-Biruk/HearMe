import { useEffect, useRef } from "react";
import { t } from "../i18n";

function formatTime(iso, language) {
  const date = new Date(iso);
  const locale = "am-ET";
  try {
    return date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
  } catch (err) {
    return date.toLocaleTimeString();
  }
}

export default function CaptionDisplay({ messages, language, onSayAgain }) {
  const logRef = useRef(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <main
      ref={logRef}
      className="conversation"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
    >
      {messages.length === 0 ? (
        <div className="empty-card">
          <span className="empty-mark" aria-hidden="true">
            <img src="/logo.png" alt="" />
          </span>
          <p className="empty-hint">{t("emptyHint", language)}</p>
        </div>
      ) : (
        messages.map((message) => {
          const spoken = message.kind === "spoken";
          return (
            <article key={message.id} className={spoken ? "bubble spoken" : "bubble typed"}>
              <p className="meta">
                <span>{spoken ? t("heard", language) : t("you", language)}</span>
                <time dateTime={message.at}>{formatTime(message.at, language)}</time>
              </p>
              <p className="bubble-text">{message.text}</p>
              {spoken ? (
                <button type="button" className="say-again" onClick={() => onSayAgain()}>
                  {t("sayAgain", language)}
                </button>
              ) : null}
            </article>
          );
        })
      )}
    </main>
  );
}
