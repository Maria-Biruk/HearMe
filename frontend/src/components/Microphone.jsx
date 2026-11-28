import { useRef, useState } from "react";
import { t } from "../i18n";
import { transcribeAudio } from "../services/api";

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3A5.3 5.3 0 0 1 12 16.3 5.3 5.3 0 0 1 6.7 11H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-1.7z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}

function buzz(enabled) {
  if (!enabled || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(200);
  } catch (err) {
    /* Some browsers block vibration outside a direct tap. */
  }
}

export default function Microphone({ language, vibration, serverError, onStatus, onCaption }) {
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recordingRef = useRef(false);
  const micLockRef = useRef(false);
  const busyRef = useRef(false);
  const optionsRef = useRef({ language, vibration, serverError, onStatus, onCaption });
  optionsRef.current = { language, vibration, serverError, onStatus, onCaption };

  function releaseMic() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  function setMicRecording(on) {
    recordingRef.current = on;
    setRecording(on);
  }

  async function sendRecording(file) {
    const { vibration: canBuzz, serverError: fallback, onStatus: report, onCaption: addCaption } = optionsRef.current;
    busyRef.current = true;
    report({ kind: "key", key: "thinking", error: false });
    const result = await transcribeAudio(file, fallback);
    busyRef.current = false;
    if (result.type === "caption") {
      addCaption(result.text);
      buzz(canBuzz);
      report({ kind: "empty" });
      return;
    }
    if (result.type === "demo") {
      addCaption(result.text);
      buzz(canBuzz);
      report({ kind: "key", key: "demo", error: false });
      return;
    }
    if (result.type === "raw") {
      report({ kind: "raw", text: result.text, error: true });
      return;
    }
    report({ kind: "key", key: result.key, error: true });
  }

  async function startRecording() {
    if (micLockRef.current || recordingRef.current) return;
    const report = optionsRef.current.onStatus;
    micLockRef.current = true;
    if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") {
      micLockRef.current = false;
      report({ kind: "key", key: "micUnsupported", error: true });
      return;
    }
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      micLockRef.current = false;
      report({ kind: "key", key: "micBlocked", error: true });
      return;
    }

    let mime = "";
    if (MediaRecorder.isTypeSupported("audio/webm")) mime = "audio/webm";
    else if (MediaRecorder.isTypeSupported("audio/mp4")) mime = "audio/mp4";

    chunksRef.current = [];
    let recorder;
    try {
      recorder = mime
        ? new MediaRecorder(streamRef.current, { mimeType: mime })
        : new MediaRecorder(streamRef.current);
    } catch (err) {
      micLockRef.current = false;
      releaseMic();
      report({ kind: "key", key: "micUnsupported", error: true });
      return;
    }

    recorderRef.current = recorder;
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data && event.data.size) chunksRef.current.push(event.data);
    });
    recorder.addEventListener("stop", () => {
      const type = recorder.mimeType || mime || "audio/webm";
      const blob = new Blob(chunksRef.current, { type });
      micLockRef.current = false;
      releaseMic();
      setMicRecording(false);
      if (blob.size < 1000) {
        optionsRef.current.onStatus({ kind: "key", key: "tooShort", error: true });
        return;
      }
      const safari = type.indexOf("mp4") !== -1;
      const file = new File([blob], safari ? "speech.mp4" : "speech.webm", { type });
      sendRecording(file);
    });

    recorder.start();
    setMicRecording(true);
    report({ kind: "key", key: "listening", error: false });
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    else {
      micLockRef.current = false;
      releaseMic();
      setMicRecording(false);
    }
  }

  function onClick() {
    if (busyRef.current) return;
    if (recordingRef.current) {
      stopRecording();
      return;
    }
    if (micLockRef.current) return;
    startRecording();
  }

  return (
    <button
      type="button"
      className={recording ? "mic recording" : "mic"}
      aria-label={t(recording ? "micStop" : "micStart", language)}
      onClick={onClick}
    >
      {recording ? <StopIcon /> : <MicIcon />}
    </button>
  );
}
