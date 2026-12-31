import { useSettingsStore } from "@/lib/os/settings-store";

// Synthesised via the Web Audio API rather than sound files: no asset
// weight, and never a system sound file (AGENTS.md rule 7 covers sounds
// too, not just logos/icons). Off by default (SRS 5.4); every call below
// re-checks the setting itself, so toggling it mid-session takes effect
// immediately without each call site needing to know about it.

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") {
    return null;
  }
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function enabled(): boolean {
  return useSettingsStore.getState().sound;
}

function tone(
  freq: number,
  durationMs: number,
  type: OscillatorType = "sine",
  peakGain = 0.05,
) {
  const audio = getContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const now = audio.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

/** A soft rising two-note blip, for a window opening. */
export function playOpen() {
  if (!enabled()) return;
  tone(520, 90);
  setTimeout(() => enabled() && tone(720, 90), 70);
}

/** A soft falling two-note blip, for a window closing or minimising. */
export function playClose() {
  if (!enabled()) return;
  tone(520, 90);
  setTimeout(() => enabled() && tone(360, 110), 70);
}

/** A short neutral tick, for lighter interactions (Start/Dock toggle). */
export function playClick() {
  if (!enabled()) return;
  tone(880, 40, "square", 0.03);
}

/** A brighter two-note chime, for an incoming notification. */
export function playNotify() {
  if (!enabled()) return;
  tone(660, 100);
  setTimeout(() => enabled() && tone(880, 140), 90);
}
