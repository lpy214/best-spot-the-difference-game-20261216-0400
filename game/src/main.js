// Boot and input for Twin Lanterns: canvas scaling, the animation loop,
// mouse and keyboard hunting (with a mirrored magnifier cursor so the twin
// panel always shows where you are looking), buttons and sound triggers.

import { PANEL, STAGE, clamp } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, TwinLanternsGame } from './game.js';
import { drawGame, layoutButtons } from './render.js';
import { stageShot } from './shots.js';
import {
  isMuted, playClear, playClick, playFound, playGameOver, playHint,
  playWin, playWrong, toggleMuted, wakeAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
const game = new TwinLanternsGame();
const view = { cursor: null, hoverId: null, muted: false };

// Screenshot mode (?shot=play|harbour|win) stages a frozen frame instead of
// starting the loop, so captures are deterministic.
const shotName = new URLSearchParams(window.location.search).get('shot');
const shotView = shotName ? stageShot(shotName, game) : null;
if (shotView) Object.assign(view, shotView);

/** Fit the 1280x720 stage into the window, sharp on retina displays. */
function resize() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(STAGE.width * scale * dpr);
  canvas.height = Math.round(STAGE.height * scale * dpr);
  canvas.style.width = `${Math.round(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.round(STAGE.height * scale)}px`;
  ctx.setTransform(canvas.width / STAGE.width, 0, 0, canvas.height / STAGE.height, 0, 0);
  if (shotName) drawGame(ctx, game, view);
}
window.addEventListener('resize', resize);
resize();

/** Convert a pointer event to stage coordinates. */
function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

/** Which panel (0 left, 1 right) a stage point is in, with local coords. */
function panelPoint(point) {
  for (const panel of [0, 1]) {
    const originX = panel === 0 ? PANEL.leftX : PANEL.rightX;
    const localX = point.x - originX;
    const localY = point.y - PANEL.top;
    if (localX >= 0 && localX <= PANEL.width && localY >= 0 && localY <= PANEL.height) {
      return { x: localX, y: localY, panel };
    }
  }
  return null;
}

/** The button under a stage point, if any. */
function buttonAt(point) {
  return layoutButtons(game, view.muted).find((button) => (
    point.x >= button.x && point.x <= button.x + button.w
    && point.y >= button.y && point.y <= button.y + button.h
  )) || null;
}

/** Announce state changes to screen readers. */
function announce() {
  statusLine.textContent = game.screen === SCREEN_PLAY
    ? `${game.scene.name}: found ${game.foundCount} of 7, ${game.remaining} remaining, `
      + `${Math.ceil(game.timeLeft)} seconds left, ${game.hearts} hearts.`
    : `Twin Lanterns, ${game.screen} screen. Score ${game.score}.`;
}

/** React to a game event with sound. */
function react(event) {
  if (event === 'found') playFound(game.streak);
  else if (event === 'wrong') playWrong();
  else if (event === 'cleared') playClear();
  else if (event === 'win') playWin();
  else if (event === 'over') playGameOver();
  if (event) announce();
}

/** Perform a button's action. */
function pressButton(id) {
  wakeAudio();
  if (id === 'play' || id === 'again') game.startRun();
  else if (id.startsWith('scene-')) game.startAt(Number(id.slice(6)));
  else if (id === 'next') game.nextScene();
  else if (id === 'retry') game.retryScene();
  else if (id === 'restart') game.retryScene();
  else if (id === 'menu') game.toTitle();
  else if (id === 'pause') game.togglePause();
  else if (id === 'sound') view.muted = toggleMuted();
  else if (id === 'hint') {
    if (game.useHint() >= 0) playHint();
    announce();
    return;
  } else return;
  playClick();
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const point = stagePoint(event);
  view.cursor = panelPoint(point);
  const button = buttonAt(point);
  view.hoverId = button ? button.id : null;
  canvas.style.cursor = button ? 'pointer' : view.cursor ? 'none' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  wakeAudio();
  const point = stagePoint(event);
  const button = buttonAt(point);
  if (button && button.enabled !== false) {
    pressButton(button.id);
    return;
  }
  const local = panelPoint(point);
  if (local) react(game.clickAt(local.x, local.y, local.panel));
});

canvas.addEventListener('pointerleave', () => {
  view.cursor = null;
  view.hoverId = null;
});

// Keyboard hunting: arrows move the magnifier on the left panel (mirrored on
// the right), Enter or Space clicks where it sits.
const keyboardCursor = { x: PANEL.width / 2, y: PANEL.height / 2, panel: 0 };
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  wakeAudio();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key.startsWith('arrow')) {
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') keyboardCursor.x -= step;
    if (key === 'arrowright') keyboardCursor.x += step;
    if (key === 'arrowup') keyboardCursor.y -= step;
    if (key === 'arrowdown') keyboardCursor.y += step;
    keyboardCursor.x = clamp(keyboardCursor.x, 0, PANEL.width);
    keyboardCursor.y = clamp(keyboardCursor.y, 0, PANEL.height);
    view.cursor = { ...keyboardCursor };
  } else if (key === 'enter' || key === ' ') {
    if (game.screen === SCREEN_PLAY) react(game.clickAt(keyboardCursor.x, keyboardCursor.y, 0));
    else if (game.screen === SCREEN_TITLE) pressButton('play');
    else {
      const primary = layoutButtons(game, view.muted).find((button) => button.primary);
      if (primary) pressButton(primary.id);
    }
  } else if (key === 'h') pressButton('hint');
  else if (key === 'p' || key === 'escape') pressButton('pause');
  else if (key === 'r' && game.screen === SCREEN_PLAY) pressButton('restart');
  else if (key === 'm') pressButton('sound');
});

// The loop: fixed-feeling dt clamped so a backgrounded tab cannot eat the clock.
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  react(game.update(dt));
  drawGame(ctx, game, view);
  requestAnimationFrame(frame);
}
if (!shotName) {
  announce();
  requestAnimationFrame(frame);
}
