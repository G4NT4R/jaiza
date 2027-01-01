/**
 * Counter feedback: short Web Audio tones and haptic patterns, controlled by
 * the per-terminal preferences. Every call is best-effort — browsers may block
 * audio or lack vibration, and the terminal must keep working either way.
 */
import { getFeedbackPrefs } from "./terminal-prefs";

export type FeedbackKind = "success" | "error" | "warning" | "info";

type Tone = { frequency: number; start: number; duration: number; gain: number };

type FeedbackPattern = {
  wave: OscillatorType;
  tones: Tone[];
  vibrate: number | number[];
};

const PATTERNS: Record<FeedbackKind, FeedbackPattern> = {
  success: {
    wave: "sine",
    tones: [
      { frequency: 880, start: 0, duration: 0.08, gain: 0.06 },
      { frequency: 1318.5, start: 0.09, duration: 0.13, gain: 0.05 },
    ],
    vibrate: [35, 25, 35],
  },
  error: {
    wave: "triangle",
    tones: [
      { frequency: 233.1, start: 0, duration: 0.14, gain: 0.07 },
      { frequency: 185, start: 0.16, duration: 0.2, gain: 0.06 },
    ],
    vibrate: [90, 40, 90],
  },
  warning: {
    wave: "triangle",
    tones: [{ frequency: 466.2, start: 0, duration: 0.15, gain: 0.05 }],
    vibrate: [60, 40, 60],
  },
  info: {
    wave: "sine",
    tones: [{ frequency: 659.3, start: 0, duration: 0.08, gain: 0.04 }],
    vibrate: [20],
  },
};

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!audioContext || audioContext.state === "closed") {
      audioContext = new Ctor();
    }
    return audioContext;
  } catch {
    return null;
  }
}

function playTones(kind: FeedbackKind) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const pattern = PATTERNS[kind];
  try {
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {
        // Audio is best-effort: a rejected resume must not surface as an error.
      });
    }
    const base = ctx.currentTime;
    for (const tone of pattern.tones) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = pattern.wave;
      oscillator.frequency.setValueAtTime(tone.frequency, base + tone.start);
      gain.gain.setValueAtTime(0.0001, base + tone.start);
      gain.gain.exponentialRampToValueAtTime(tone.gain, base + tone.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, base + tone.start + tone.duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(base + tone.start);
      oscillator.stop(base + tone.start + tone.duration + 0.02);
    }
  } catch {
    // Ignore audio failures (autoplay policy, closed context, missing device).
  }
}

/** Plays the cue for an action if sound and/or haptics are enabled on this terminal. */
export function emitTerminalFeedback(terminalId: string, kind: FeedbackKind) {
  if (typeof window === "undefined") return;
  const prefs = getFeedbackPrefs(terminalId);
  if (prefs.sound) playTones(kind);
  if (
    prefs.haptic &&
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(PATTERNS[kind].vibrate);
    } catch {
      // Vibration is optional and may be blocked by the browser.
    }
  }
}
