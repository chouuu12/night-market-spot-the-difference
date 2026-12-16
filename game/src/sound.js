// sound.js — tiny WebAudio chimes, synthesized live; no audio files.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0, ac.currentTime + at);
  env.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

// A found difference: a bright two-note lantern chime, higher with the streak.
export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 55;
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

// A wrong click: a soft low thud, never a harsh buzz.
export function playWrong() {
  tone(150, 0, 0.2, "triangle", 0.18);
  tone(112, 0.05, 0.26, "sine", 0.14);
}

export function playHint() {
  tone(1180, 0, 0.16, "sine", 0.1);
  tone(1560, 0.1, 0.22, "sine", 0.09);
}

// Scene cleared / game won: a little pentatonic run.
export function playFanfare(big) {
  const notes = big ? [523, 659, 784, 1047, 784, 1047, 1319] : [523, 659, 784, 1047];
  notes.forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.15));
}

export function playTick() {
  tone(980, 0, 0.07, "square", 0.045);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
