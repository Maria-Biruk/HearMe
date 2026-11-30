const API = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const MOCK_IF_OFFLINE = true;

const MOCKS = [
  "ሰላም! እንዴት ነህ?",
  "እባክዎ ቀስ ብለው ይናገሩ",
  "ዋጋው ስንት ነው?",
  "ወደ ክሊኒኩ ቀጥታ ይሂዱ",
  "እርዳታ ያስፈልገኛል",
];

function formatDetail(detail, fallback) {
  if (typeof detail === "string" && detail.trim()) return detail.trim();
  if (Array.isArray(detail)) {
    const parts = detail
      .map((item) => (typeof item === "string" ? item : item?.msg || ""))
      .filter(Boolean);
    if (parts.length) return parts.join(" ");
  }
  return fallback;
}

async function request(url, options = {}, timeout = 120000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchHealth() {
  const res = await request(`${API}/health`, {}, 5000);
  if (!res.ok) throw new Error("health");
  const data = await res.json();
  if (!data || data.status !== "ok") throw new Error("health");
  return data;
}

export async function transcribeAudio(file, fallback) {
  const body = new FormData();
  body.append("audio", file, file.name);
  body.append("language", "am");

  try {
    const res = await request(`${API}/transcribe`, { method: "POST", body });
    if (!res.ok) {
      let detail = fallback;
      try {
        const data = await res.json();
        if (data?.detail != null) detail = formatDetail(data.detail, fallback);
      } catch {
        /* Keep the generic message when the response is not JSON. */
      }
      return { type: "raw", text: detail };
    }

    const data = await res.json();
    const text = typeof data?.text === "string" ? data.text.trim() : "";
    if (data?.status === "success" && text) {
      return { type: "caption", text, mode: data.mode || "model" };
    }
    return { type: "key", key: "noSpeech" };
  } catch (error) {
    if (MOCK_IF_OFFLINE && error instanceof TypeError) {
      const sample = MOCKS[Math.floor(Math.random() * MOCKS.length)];
      return { type: "demo", text: sample };
    }
    return { type: "key", key: "serverError" };
  }
}
