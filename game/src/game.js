// Game state and rules for Twin Lanterns. This module knows nothing about
// canvases or clicks in screen space: callers hand it panel-local coordinates
// and read back events ('found', 'wrong', 'cleared', ...) to react to.

import { RULES, clamp } from './config.js';
import { SCENES } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_WIN = 'win';
export const SCREEN_OVER = 'over';

/** One run of the game: six scenes, a score, hearts and a clock per scene. */
export class TwinLanternsGame {
  constructor() {
    this.screen = SCREEN_TITLE;
    this.sceneIndex = 0;
    this.score = 0;
    this.bestScore = 0;
    this.totalFound = 0;
    this.totalMistakes = 0;
    this.paused = false;
    this.elapsed = 0; // seconds since boot, drives animations
    this.resetScene(0);
  }

  /** The scene definition currently on the table. */
  get scene() {
    return SCENES[this.sceneIndex];
  }

  /** How many differences are still hiding in this scene. */
  get remaining() {
    return this.found.filter((mark) => !mark).length;
  }

  /** How many differences have been circled in this scene. */
  get foundCount() {
    return this.found.filter(Boolean).length;
  }

  /** Start a fresh run from the first scene. */
  startRun() {
    this.score = 0;
    this.totalFound = 0;
    this.totalMistakes = 0;
    this.loadScene(0);
  }

  /** Jump straight to one scene (the title screen lets you pick any). */
  startAt(sceneIndex) {
    this.score = 0;
    this.totalFound = 0;
    this.totalMistakes = 0;
    this.loadScene(clamp(sceneIndex, 0, SCENES.length - 1));
  }

  /** Load a scene and put the game on the play screen. */
  loadScene(sceneIndex) {
    this.sceneIndex = sceneIndex;
    this.resetScene(sceneIndex);
    this.screen = SCREEN_PLAY;
    this.paused = false;
  }

  /** Per-scene state: marks, clock, hearts, hints, streak and effects. */
  resetScene(sceneIndex) {
    this.found = SCENES[sceneIndex].differences.map(() => false);
    this.foundAt = SCENES[sceneIndex].differences.map(() => -10);
    this.timeLeft = SCENES[sceneIndex].seconds;
    this.hearts = RULES.hearts;
    this.hintsLeft = RULES.hintsPerScene;
    this.streak = 0;
    this.hintIndex = -1;
    this.hintUntil = -10;
    this.wrongMark = null; // {x, y, panel, until} for the red X flash
    this.particles = [];
    this.banner = ''; // short message shown under the panels
    this.bannerUntil = -10;
    this.lastClearBonus = 0;
  }

  /** Advance animations and, while playing, the countdown clock. */
  update(dt) {
    this.elapsed += dt;
    this.particles = this.particles.filter((p) => this.elapsed - p.born < p.life);
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    if (this.screen !== SCREEN_PLAY || this.paused) return null;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = SCREEN_OVER;
      this.overReason = 'time';
      return 'over';
    }
    return null;
  }

  /**
   * A click at panel-local (x, y) on panel 0 (left) or 1 (right).
   * Returns 'found', 'wrong', 'cleared', 'win', 'over' or null.
   */
  clickAt(x, y, panel) {
    if (this.screen !== SCREEN_PLAY || this.paused) return null;
    const differences = this.scene.differences;
    let nearest = -1;
    let nearestDistance = Infinity;
    differences.forEach((diff, i) => {
      if (this.found[i]) return;
      const distance = Math.hypot(x - diff.x, y - diff.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = i;
      }
    });
    if (nearest >= 0 && nearestDistance <= differences[nearest].r + RULES.clickSlack) {
      return this.markFound(nearest);
    }
    return this.markWrong(x, y, panel);
  }

  /** Circle a difference, score it, and check for a cleared scene. */
  markFound(index) {
    this.found[index] = true;
    this.foundAt[index] = this.elapsed;
    this.totalFound += 1;
    this.streak += 1;
    const points = RULES.findScore + (this.streak - 1) * RULES.streakBonus;
    this.score += points;
    if (this.hintIndex === index) this.hintIndex = -1;
    const diff = this.scene.differences[index];
    this.burst(diff.x, diff.y);
    this.showBanner(`Found ${diff.label}! +${points}${this.streak > 1 ? `  ·  streak x${this.streak}` : ''}`);
    if (this.remaining > 0) return 'found';
    this.lastClearBonus = Math.round(this.timeLeft) * RULES.clearTimeBonus;
    this.score += this.lastClearBonus;
    this.bestScore = Math.max(this.bestScore, this.score);
    if (this.sceneIndex >= SCENES.length - 1) {
      this.screen = SCREEN_WIN;
      return 'win';
    }
    this.screen = SCREEN_CLEAR;
    return 'cleared';
  }

  /** A wrong click costs a heart, five seconds and the streak. */
  markWrong(x, y, panel) {
    this.hearts -= 1;
    this.totalMistakes += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - RULES.wrongScorePenalty);
    this.timeLeft = Math.max(0, this.timeLeft - RULES.wrongTimePenalty);
    this.wrongMark = { x, y, panel, until: this.elapsed + 0.7 };
    this.showBanner(`Not there — ${this.hearts} ${this.hearts === 1 ? 'heart' : 'hearts'} left, −${RULES.wrongTimePenalty}s`);
    if (this.hearts <= 0 || this.timeLeft <= 0) {
      this.screen = SCREEN_OVER;
      this.overReason = this.hearts <= 0 ? 'hearts' : 'time';
      return 'over';
    }
    return 'wrong';
  }

  /**
   * Spend a hint: pulse a ring around one still-hidden difference for a
   * couple of seconds. Returns the difference index, or -1 if none to give.
   */
  useHint() {
    if (this.screen !== SCREEN_PLAY || this.paused) return -1;
    if (this.hintsLeft <= 0 || this.remaining === 0) return -1;
    const hidden = this.scene.differences
      .map((diff, i) => i)
      .filter((i) => !this.found[i]);
    // Prefer the difference the player has been missing longest in list order
    // after a rotating offset, so repeated hints tour the picture.
    const pick = hidden[(this.totalFound + this.totalMistakes) % hidden.length];
    this.hintsLeft -= 1;
    this.hintIndex = pick;
    this.hintUntil = this.elapsed + 2.4;
    this.score = Math.max(0, this.score - RULES.hintScorePenalty);
    this.showBanner(`Hint: look for ${this.scene.differences[pick].label} (−${RULES.hintScorePenalty})`);
    return pick;
  }

  /** Move on from a cleared scene to the next picture. */
  nextScene() {
    if (this.screen !== SCREEN_CLEAR) return;
    this.loadScene(this.sceneIndex + 1);
  }

  /** Retry the current scene after running out of time or hearts. */
  retryScene() {
    this.loadScene(this.sceneIndex);
  }

  /** Toggle the pause overlay; only meaningful mid-scene. */
  togglePause() {
    if (this.screen !== SCREEN_PLAY) return false;
    this.paused = !this.paused;
    return this.paused;
  }

  /** Back to the title screen, keeping the best score of the session. */
  toTitle() {
    this.screen = SCREEN_TITLE;
    this.paused = false;
    this.resetScene(this.sceneIndex);
  }

  /** Show a one-line message under the panels for a few seconds. */
  showBanner(text) {
    this.banner = text;
    this.bannerUntil = this.elapsed + 3.2;
  }

  /** A little burst of golden sparks at a found difference. */
  burst(x, y) {
    for (let i = 0; i < 22; i += 1) {
      const angle = (i / 22) * Math.PI * 2 + (i % 5) * 0.13;
      const speed = 60 + (i % 7) * 26;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        born: this.elapsed,
        life: 0.65 + (i % 4) * 0.12,
        size: 2.4 + (i % 3),
      });
    }
  }
}
