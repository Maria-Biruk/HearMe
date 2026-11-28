export const SETTINGS_KEY = "hearme.settings";

export const DEFAULT_SETTINGS = {
  language: "am",
  theme: "system",
  textSize: 2.2,
  vibration: true,
  highContrast: false
};

export function clampSize(value) {
  const stepped = Math.round(Number(value) * 10) / 10;
  return Math.min(4, Math.max(1.2, stepped));
}

export function sanitizeSettings(data) {
  const next = { ...DEFAULT_SETTINGS };
  if (!data || typeof data !== "object") return next;
  next.language = "am";
  if (data.theme === "system" || data.theme === "light" || data.theme === "dark") {
    next.theme = data.theme;
  }
  const size = Number(data.textSize);
  if (Number.isFinite(size)) next.textSize = clampSize(size);
  if (typeof data.vibration === "boolean") next.vibration = data.vibration;
  if (typeof data.highContrast === "boolean") next.highContrast = data.highContrast;
  return next;
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw));
  } catch (err) {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    /* Private browsing can block storage. Defaults still apply in memory. */
  }
}

export function applySettings(settings) {
  const root = document.documentElement;
  if (settings.theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", settings.theme);

  root.style.setProperty("--fs", settings.textSize.toFixed(1) + "rem");

  if (settings.highContrast) root.setAttribute("data-contrast", "high");
  else root.removeAttribute("data-contrast");

  root.lang = settings.language;
}
