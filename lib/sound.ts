type AudioCtor = typeof AudioContext;

function getAudioCtor(): AudioCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext;
}

function tone(ctx: AudioContext, freq: number, start: number, duration: number, gain = 0.18) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.05);
}

/** Short, bright two-note chime played on payment success (generated, no audio file needed). */
export function playSuccessChime() {
  const Ctor = getAudioCtor();
  if (!Ctor) return;
  try {
    const ctx = new Ctor();
    tone(ctx, 1046.5, 0, 0.18);
    tone(ctx, 1568, 0.12, 0.35);
    setTimeout(() => ctx.close().catch(() => undefined), 800);
  } catch {
    /* audio blocked – ignore */
  }
}

export function playErrorTone() {
  const Ctor = getAudioCtor();
  if (!Ctor) return;
  try {
    const ctx = new Ctor();
    tone(ctx, 330, 0, 0.22, 0.12);
    tone(ctx, 247, 0.18, 0.3, 0.12);
    setTimeout(() => ctx.close().catch(() => undefined), 800);
  } catch {
    /* ignore */
  }
}

export function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}
