import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { transcribeAudio } from "../services/api";

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3"></rect>
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"></path>
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="2"></rect>
    </svg>
  );
}

function buzz(enabled) {
  if (!enabled || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(200);
  } catch {
    /* Some browsers block vibration outside a direct tap. */
  }
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function Microphone({
  language,
  vibration,
  serverError,
  onStatus,
  onCaption,
  onRecordingChange,
}) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const buttonRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recordingRef = useRef(false);
  const micLockRef = useRef(false);
  const busyRef = useRef(false);
  const timerRef = useRef(null);
  const startedAtRef = useRef(0);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationRef = useRef(null);
  const optionsRef = useRef({ language, vibration, serverError, onStatus, onCaption, onRecordingChange });
  optionsRef.current = { language, vibration, serverError, onStatus, onCaption, onRecordingChange };

  function releaseMic() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function stopMeter() {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    analyserRef.current = null;
    audioContextRef.current?.close().catch(() => {});
    audioContextRef.current = null;
    buttonRef.current?.style.setProperty("--mic-level", "0");
  }

  function startMeter(stream) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      const context = new AudioContextClass();
      const analyser = context.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.75;
      context.createMediaStreamSource(stream).connect(analyser);
      audioContextRef.current = context;
      analyserRef.current = analyser;
      const samples = new Uint8Array(analyser.frequencyBinCount);

      const update = () => {
        analyser.getByteFrequencyData(samples);
        const level = samples.reduce((sum, value) => sum + value, 0) / (samples.length * 255);
        buttonRef.current?.style.setProperty("--mic-level", level.toFixed(3));
        animationRef.current = requestAnimationFrame(update);
      };
      update();
    } catch {
      /* CSS motion remains as a fallback when Web Audio is unavailable. */
    }
  }

  function setMicRecording(on) {
    recordingRef.current = on;
    setRecording(on);
    optionsRef.current.onRecordingChange?.(on);
    if (on) {
      startedAtRef.current = Date.now();
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }, 250);
    } else {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
      stopMeter();
    }
  }

  async function sendRecording(file) {
    const current = optionsRef.current;
    busyRef.current = true;
    current.onStatus({ kind: "key", key: "thinking", error: false });
    const result = await transcribeAudio(file, current.serverError);
    busyRef.current = false;

    if (result.type === "caption" || result.type === "demo") {
      current.onCaption(result.text);
      buzz(current.vibration);
      current.onStatus({
        kind: "key",
        key: result.mode === "mock_fallback" || result.type === "demo" ? "demo" : "ready",
        error: false,
      });
      return;
    }
    if (result.type === "raw") {
      current.onStatus({ kind: "raw", text: result.text, error: true });
      return;
    }
    current.onStatus({ kind: "key", key: result.key, error: true });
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
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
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
    } catch {
      micLockRef.current = false;
      releaseMic();
      report({ kind: "key", key: "micUnsupported", error: true });
      return;
    }

    recorderRef.current = recorder;
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data?.size) chunksRef.current.push(event.data);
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
      const safari = type.includes("mp4");
      const file = new File([blob], safari ? "speech.mp4" : "speech.webm", { type });
      sendRecording(file);
    });

    recorder.start();
    startMeter(streamRef.current);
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
    if (recordingRef.current) stopRecording();
    else if (!micLockRef.current) startRecording();
  }

  useEffect(() => () => {
    window.clearInterval(timerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    releaseMic();
    audioContextRef.current?.close().catch(() => {});
  }, []);

  return (
    <div className="mic-control">
      <div className="mic-halo" aria-hidden="true"></div>
      <button
        ref={buttonRef}
        type="button"
        className={`mic${recording ? " recording" : ""}`}
        aria-label={t(recording ? "micStop" : "micStart", language)}
        aria-pressed={recording}
        aria-busy={busyRef.current}
        onClick={onClick}
      >
        {recording ? <StopIcon /> : <MicIcon />}
      </button>
      <span className="mic-caption">
        {recording ? formatDuration(elapsed) : t("micHint", language)}
      </span>
    </div>
  );
}
