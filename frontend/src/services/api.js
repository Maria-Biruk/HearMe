// Production (Vercel): no VITE_API_URL → use same domain (relative URLs, no CORS).
// Local dev: falls back to localhost backend.
const API = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/$/, "")
  : (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");
const MOCK_IF_OFFLINE = true;

const MOCKS = [
  "ሰላም! እንዴት ነህ?",
  "እባክዎ ቀስ ብለው ይናገሩ",
  "ዋጋው ስንት ነው?",
  "ወደ ክሊኒኩ ቀጥታ ይሂዱ",
  "እርዳታ ያስፈልገኛል"
];

function formatDetail(detail, fallback) {
  if (typeof detail === "string" && detail.trim()) return detail.trim();
  if (Array.isArray(detail)) {
    const parts = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item.msg === "string") return item.msg;
        return "";
      })
      .filter(Boolean);
    if (parts.length) return parts.join(" ");
  }
  return fallback;
}

export async function fetchHealth() {
  const res = await fetch(`${API}/health`);
  if (!res.ok) throw new Error("health");
  const data = await res.json();
  if (!data || data.status !== "ok") throw new Error("health");
  return true;
}

export async function transcribeAudio(file, fallback) {
  const body = new FormData();
  body.append("audio", file, file.name);
  body.append("language", "am");
  try {
    const res = await fetch(`${API}/transcribe`, { method: "POST", body });
    if (!res.ok) {
      let detail = fallback;
      try {
        const data = await res.json();
        if (data && data.detail != null) detail = formatDetail(data.detail, fallback);
      } catch (err) {
        /* Keep the generic message when the body is not JSON. */
      }
      return { type: "raw", text: detail };
    }
    const data = await res.json();
    const text = data && typeof data.text === "string" ? data.text.trim() : "";
    if (data && data.status === "success" && text) return { type: "caption", text };
    return { type: "key", key: "noSpeech" };
  } catch (err) {
    if (MOCK_IF_OFFLINE && err instanceof TypeError) {
      const sample = MOCKS[Math.floor(Math.random() * MOCKS.length)];
      return { type: "demo", text: sample };
    }
    return { type: "key", key: "serverError" };
  }
}
