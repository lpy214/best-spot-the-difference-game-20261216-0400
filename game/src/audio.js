// Tiny synthesized sound effects with WebAudio — no audio files, nothing to
// load. Every sound is a few oscillators with a quick decay envelope, created
// lazily on the first user gesture so browsers never block the context.

let context = null;
let muted = false;

/** Create (or resume) the shared AudioContext; safe to call on every click. */
export function wakeAudio() {
  if (context === null) {
    const Constructor = window.AudioContext || window.webkitAudioContext;
    if (!Constructor) return;
    context = new Constructor();
  }
  if (context.state === 'suspended') context.resume();
}

/** Flip the mute switch and report the new state. */
export function toggleMuted() {
  muted = !muted;
  return muted;
}

/** Whether sound is currently muted. */
export function isMuted() {
  return muted;
}

/** One soft note: frequency in Hz, start offset and length in seconds. */
function note(frequency, offset, length, type = 'sine', volume = 0.16) {
  if (context === null || muted) return;
  const start = context.currentTime + offset;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}

/** A bright two-note chime; the pitch climbs with the finding streak. */
export function playFound(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  note(base, 0, 0.22, 'sine', 0.18);
  note(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  note(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

/** A low, dull thud for a wrong click. */
export function playWrong() {
  note(160, 0, 0.22, 'triangle', 0.18);
  note(118, 0.05, 0.28, 'triangle', 0.15);
}

/** A questioning two-note blip when a hint is spent. */
export function playHint() {
  note(880, 0, 0.16, 'sine', 0.12);
  note(1174, 0.12, 0.24, 'sine', 0.12);
}

/** A short rising arpeggio for clearing a scene. */
export function playClear() {
  [523, 659, 784, 1046].forEach((frequency, i) => note(frequency, i * 0.1, 0.4, 'triangle', 0.16));
}

/** A longer fanfare for finishing the whole game. */
export function playWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((frequency, i) => {
    note(frequency, i * 0.13, 0.55, 'triangle', 0.17);
  });
  note(262, 0, 1.1, 'sine', 0.1);
  note(392, 0.26, 0.9, 'sine', 0.1);
}

/** A descending sigh when the clock or the hearts run out. */
export function playGameOver() {
  [392, 330, 262, 196].forEach((frequency, i) => note(frequency, i * 0.16, 0.42, 'triangle', 0.15));
}

/** A neutral click for buttons. */
export function playClick() {
  note(740, 0, 0.08, 'sine', 0.08);
}
