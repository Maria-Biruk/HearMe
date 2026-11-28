/* All user-facing text is Amharic. */
export const I18N = {
  am: {
    appName: "HearMe",
    flip: "ገልብጥ",
    settings: "ቅንብሮች",
    close: "ዝጋ",
    send: "ላክ",
    replyLabel: "መልስ ይጻፉ",
    replyPlaceholder: "መልስ ይጻፉ…",
    emptyHint: "ማይክሮፎኑን ነክተው ይናገሩ",
    heard: "የተሰማ",
    you: "እኔ",
    sayAgain: "እንደገና ይበሉ",
    sayAgainText: "እባክዎ እንደገና ይናገሩ",
    listening: "እየሰማ ነው… ለማቆም እንደገና ይንኩ",
    thinking: "ንግግሩን በማንበብ ላይ…",
    noSpeech: "ምንም ንግግር አልተሰማም። ወደ ስልኩ ቀርበው እንደገና ይሞክሩ",
    tooShort: "ቀረጻው በጣም አጭር ነው",
    micBlocked: "ማይክሮፎኑን ይፍቀዱ። ይህ ገጽ https ወይም localhost ላይ መሆን አለበት",
    micUnsupported: "ይህ አሳሽ ድምጽ መቅዳት አይችልም",
    demo: "የማሳያ ሁኔታ በርቷል",
    healthFail: "አገልጋዩ አልተገናኘም። የማሳያ ጽሑፍ ጥቅም ላይ ይውላል",
    serverError: "አገልጋዩ ስህተት መለሰ",
    interfaceLanguage: "የገጽ ቋንቋ",
    themeLabel: "ገጽታ",
    themeSystem: "ስርዓት",
    themeLight: "ብርሃን",
    themeDark: "ጨለማ",
    textSize: "የጽሑፍ መጠን",
    previewText: "ሰላም! እንዴት ነህ?",
    vibration: "አዲስ ጽሑፍ ሲመጣ ንዝረት",
    highContrast: "ከፍተኛ ንፅፅር",
    speechLine: "የንግግር ለይቶ ማወቅ፦ አማርኛ",
    reset: "ወደ ነባሪ መልስ",
    on: "በርቷል",
    off: "ጠፍቷል",
    packGeneral: "አጠቃላይ",
    packMarket: "ገበያ",
    packClinic: "ክሊኒክ",
    packDirections: "አቅጣጫ",
    packEmergency: "አደጋ",
    micStart: "መቅዳት ጀምር",
    micStop: "መቅዳት አቁም",
    packs: {
      general: [
        "ሰላም",
        "አዎ",
        "አይ",
        "አመሰግናለሁ",
        "ቀስ ብለው ይናገሩ",
        "እባክዎ ይጻፉልኝ",
        "መስማት የተሳነኝ ነኝ"
      ],
      market: [
        "ይህ ስንት ነው?",
        "ዋጋው ውድ ነው",
        "ቅናሽ አለ?",
        "ይህን እፈልጋለሁ",
        "ሒሳብ ስንት ነው?",
        "ሌላ አለ?"
      ],
      clinic: [
        "ሐኪም ማየት እፈልጋለሁ",
        "ህመም ይሰማኛል",
        "ራሴን ያመኛል",
        "መድኃኒት እፈልጋለሁ",
        "ቀጠሮ አለኝ"
      ],
      directions: [
        "የት ነው?",
        "አውቶብስ ጣቢያ የት ነው?",
        "ሩቅ ነው?",
        "ቀጥታ ነው?",
        "መጸዳጃ ቤት የት ነው?"
      ],
      emergency: [
        "እርዳታ እፈልጋለሁ!",
        "ሐኪም ይጥሩ",
        "አምቡላንስ ይጥሩ",
        "ቤተሰቤን ይደውሉ",
        "ፖሊስ ይጥሩ",
        "መስማት የተሳነኝ ነኝ፣ ይጻፉልኝ"
      ]
    }
  }
};

export const PACK_IDS = ["general", "clinic", "emergency"];

export const PACK_LABEL = {
  general: "packGeneral",
  market: "packMarket",
  clinic: "packClinic",
  directions: "packDirections",
  emergency: "packEmergency"
};

function languageOf() {
  return "am";
}

export function t(key, language) {
  const lang = languageOf(language);
  const value = I18N[lang][key];
  if (typeof value === "string" && value.trim()) return value;
  const fallback = I18N.am[key];
  if (typeof fallback === "string" && fallback.trim()) return fallback;
  return key;
}

export function phrases(packId, language) {
  const lang = languageOf(language);
  const list = I18N[lang].packs && I18N[lang].packs[packId];
  if (Array.isArray(list) && list.length) return list;
  return I18N.am.packs[packId];
}
