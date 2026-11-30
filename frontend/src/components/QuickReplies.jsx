import { PACK_IDS, PACK_LABEL, phrases, t } from "../i18n";

export default function QuickReplies({
  language,
  activePack,
  onPackChange,
  onReply,
}) {
  const emergency = activePack === "emergency";

  function onTabKeyDown(event, index) {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % PACK_IDS.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + PACK_IDS.length) % PACK_IDS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = PACK_IDS.length - 1;
    else return;

    event.preventDefault();
    const nextPack = PACK_IDS[nextIndex];
    onPackChange(nextPack);
    requestAnimationFrame(() => document.getElementById(`tab-${nextPack}`)?.focus());
  }

  return (
    <aside className="panel phrase-panel" aria-labelledby="phraseTitle">
      <div className="phrase-header">
        <div>
          <p className="eyebrow">{t("quickPhrases", language)}</p>
          <h2 id="phraseTitle">{t("phraseTitle", language)}</h2>
        </div>
        <span className="phrase-count" aria-hidden="true">05</span>
      </div>
      <p className="phrase-subtitle">{t("phraseSubtitle", language)}</p>

      <div className="phrase-content">
        <div id="tabs" className="tabs" role="tablist" aria-label={t("quickPhrases", language)}>
          {PACK_IDS.map((id, index) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              className={`tab${id === activePack ? " is-active" : ""}${id === "emergency" ? " is-emergency" : ""}`}
              aria-selected={id === activePack}
              aria-controls="phrasePanel"
              tabIndex={id === activePack ? 0 : -1}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              onClick={() => onPackChange(id)}
            >
              {t(PACK_LABEL[id], language)}
            </button>
          ))}
        </div>
        <div
          id="phrasePanel"
          className="replies"
          role="tabpanel"
          aria-labelledby={`tab-${activePack}`}
        >
          {phrases(activePack, language).map((phrase) => (
            <button
              key={phrase}
              type="button"
              className={`pill${emergency ? " is-emergency" : ""}`}
              onClick={() => onReply(phrase)}
            >
              <span>{phrase}</span>
              <span className="pill-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      </div>

      <div className="phrase-footer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 3 14 9-7 2-3 7-4-18Z"></path>
        </svg>
        <span>{t("quickPhraseHint", language)}</span>
      </div>
    </aside>
  );
}
