// Twin Lanterns — every layout number and colour the game uses, in one place.
// The stage is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule or click test depends on the screen size.

export const STAGE = { width: 1280, height: 720 };

// The two pictures. Scene painters draw in panel-local coordinates:
// x 0..560, y 0..440, origin at the panel's top-left corner.
export const PANEL = { width: 560, height: 440, top: 116, leftX: 36, rightX: 684 };

export const RULES = {
  differencesPerScene: 7,
  hintsPerScene: 3,
  hearts: 5,
  wrongTimePenalty: 5, // seconds shaved off the clock for a wrong click
  wrongScorePenalty: 50,
  hintScorePenalty: 75,
  findScore: 100,
  streakBonus: 25, // extra per step of an unbroken finding streak
  clearTimeBonus: 4, // points per second left when a scene is cleared
  clickSlack: 16, // pixels of grace added to each difference's own radius
};

export const PALETTE = {
  ink: '#221a33',
  backdropTop: '#2b2145',
  backdropBottom: '#171126',
  panelFrame: '#f4e3c2',
  panelFrameEdge: '#c99b5f',
  cream: '#fff6e3',
  muted: '#cbb8e8',
  gold: '#ffc94d',
  coral: '#ff6b5e',
  teal: '#2ec4b6',
  found: '#ffd23f',
  foundEdge: '#d90429',
  hint: '#4cc9f0',
  wrong: '#ef476f',
  button: '#3d2c63',
  buttonEdge: '#8a6fd6',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Format a number of seconds as m:ss for the clock. */
export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** A tiny deterministic pseudo-random generator (mulberry32) for scenery. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Clamp value into the inclusive range [low, high]. */
export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}
