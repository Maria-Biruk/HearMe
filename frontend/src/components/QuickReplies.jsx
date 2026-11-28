import { PACK_IDS, PACK_LABEL, phrases, t } from "../i18n";

export default function QuickReplies({ language, activePack, onPackChange, onReply }) {
  const emergency = activePack === "emergency";

  return (
    <>
      <div className="tabs" role="tablist">
        {PACK_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            className={
              "tab" +
              (id === activePack ? " is-active" : "") +
              (id === "emergency" ? " is-emergency" : "")
            }
            aria-selected={id === activePack}
            onClick={() => onPackChange(id)}
          >
            {t(PACK_LABEL[id], language)}
          </button>
        ))}
      </div>
      <div className="replies">
        {phrases(activePack, language).map((phrase) => (
          <button
            key={phrase}
            type="button"
            className={emergency ? "pill is-emergency" : "pill"}
            onClick={() => onReply(phrase)}
          >
            {phrase}
          </button>
        ))}
      </div>
    </>
  );
}
