// Everything the player sees: the framed twin panels, the HUD with its big
// remaining counter, found markers, hint pulses, buttons and the title /
// clear / win / game-over overlays. Input hit-testing reuses layoutButtons()
// so what is drawn is exactly what can be clicked.

import { FONT, FONT_UI, PALETTE, PANEL, RULES, STAGE, formatClock } from './config.js';
import { circle, ellipse, heart, label, line, ring, roundRect, star, strokeRoundRect } from './paint.js';
import { SCREEN_CLEAR, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './game.js';
import { SCENES } from './scenes.js';

/** Buttons for the current screen, in stage coordinates. */
export function layoutButtons(game, muted) {
  const buttons = [];
  if (game.screen === SCREEN_TITLE) {
    buttons.push({ id: 'play', x: 490, y: 512, w: 300, h: 58, label: '▶  Start hunting', primary: true });
    SCENES.forEach((scene, i) => {
      buttons.push({
        id: `scene-${i}`, x: 250 + (i % 3) * 270, y: 388 + Math.floor(i / 3) * 52,
        w: 252, h: 42, label: `${i + 1}. ${scene.name}`, chip: true,
      });
    });
    return buttons;
  }
  if (game.screen === SCREEN_CLEAR) {
    buttons.push({ id: 'next', x: 500, y: 440, w: 280, h: 54, label: 'Next picture  →', primary: true });
    buttons.push({ id: 'menu', x: 545, y: 504, w: 190, h: 42, label: 'Menu' });
    return buttons;
  }
  if (game.screen === SCREEN_WIN) {
    buttons.push({ id: 'again', x: 440, y: 470, w: 190, h: 54, label: 'Play again', primary: true });
    buttons.push({ id: 'menu', x: 650, y: 470, w: 190, h: 54, label: 'Menu' });
    return buttons;
  }
  if (game.screen === SCREEN_OVER) {
    buttons.push({ id: 'retry', x: 440, y: 470, w: 190, h: 54, label: 'Try again', primary: true });
    buttons.push({ id: 'menu', x: 650, y: 470, w: 190, h: 54, label: 'Menu' });
    return buttons;
  }
  const y = 624;
  buttons.push({ id: 'hint', x: 330, y, w: 170, h: 50, label: `💡 Hint (${game.hintsLeft})`, enabled: game.hintsLeft > 0 });
  buttons.push({ id: 'pause', x: 516, y, w: 150, h: 50, label: game.paused ? '▶ Resume' : '⏸ Pause' });
  buttons.push({ id: 'restart', x: 682, y, w: 150, h: 50, label: '↺ Restart' });
  buttons.push({ id: 'sound', x: 848, y, w: 150, h: 50, label: muted ? '🔇 Sound off' : '🔊 Sound on' });
  buttons.push({ id: 'menu', x: 1014, y, w: 150, h: 50, label: '☰ Menu' });
  return buttons;
}

/** Draw one button with its label; primary buttons glow gold. */
function drawButton(ctx, button, hovered) {
  const enabled = button.enabled !== false;
  const fill = button.primary ? PALETTE.gold : hovered && enabled ? '#523d85' : PALETTE.button;
  roundRect(ctx, button.x, button.y + 4, button.w, button.h, 14, 'rgba(0,0,0,0.35)');
  roundRect(ctx, button.x, button.y, button.w, button.h, 14, fill);
  strokeRoundRect(ctx, button.x, button.y, button.w, button.h, 14,
    button.primary ? '#fff0c2' : PALETTE.buttonEdge, 2.5);
  label(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1,
    button.chip ? 19 : 22, button.primary ? PALETTE.ink : enabled ? PALETTE.cream : '#8d7fb8', FONT_UI);
}

/** The deep-plum backdrop with a soft vignette and drifting specks. */
function drawBackdrop(ctx, elapsed) {
  const gradient = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  gradient.addColorStop(0, PALETTE.backdropTop);
  gradient.addColorStop(1, PALETTE.backdropBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 173 + 41) % STAGE.width;
    const y = (i * 97 + 23) % STAGE.height;
    const twinkle = 0.25 + 0.2 * Math.sin(elapsed * 1.6 + i * 1.7);
    circle(ctx, x, y, 1.8, `rgba(255,227,170,${twinkle})`);
  }
}

/** Header: game title, scene name, score, hearts, clock and progress. */
function drawHeader(ctx, game) {
  label(ctx, '🏮 Twin Lanterns', 40, 36, 34, PALETTE.cream, FONT, 'left');
  label(ctx, 'SPOT THE DIFFERENCE', 42, 68, 15, PALETTE.muted, FONT_UI, 'left');
  label(ctx, `Picture ${game.sceneIndex + 1} of ${SCENES.length} — ${game.scene.name}`,
    STAGE.width / 2, 34, 30, PALETTE.gold, FONT);
  label(ctx, game.scene.blurb, STAGE.width / 2, 66, 17, PALETTE.muted, FONT_UI, 'center', 'normal');
  label(ctx, `Score ${game.score}`, STAGE.width - 40, 36, 30, PALETTE.cream, FONT, 'right');
  if (game.streak > 1 && game.screen === SCREEN_PLAY) {
    label(ctx, `streak x${game.streak} 🔥`, STAGE.width - 40, 68, 17, PALETTE.coral, FONT_UI, 'right');
  }
  // HUD strip: hearts, the found counter, the clock bar and hint pips.
  for (let i = 0; i < RULES.hearts; i += 1) {
    heart(ctx, 62 + i * 38, 94, 13, i < game.hearts ? PALETTE.coral : 'rgba(255,255,255,0.16)');
  }
  label(ctx, `Found ${game.foundCount} of ${RULES.differencesPerScene}`, 330, 94, 25, PALETTE.cream, FONT_UI);
  for (let i = 0; i < RULES.differencesPerScene; i += 1) {
    circle(ctx, 472 + i * 29, 94, 10, game.found[i] ? PALETTE.found : 'rgba(255,255,255,0.18)');
    if (game.found[i]) label(ctx, '✓', 472 + i * 29, 95, 14, PALETTE.ink, FONT_UI);
  }
  const clockColour = game.timeLeft < 20 ? PALETTE.coral : PALETTE.teal;
  label(ctx, `⏱ ${formatClock(game.timeLeft)}`, 806, 94, 27, clockColour, FONT_UI);
  const fraction = Math.max(0, game.timeLeft / game.scene.seconds);
  roundRect(ctx, 872, 86, 220, 16, 8, 'rgba(255,255,255,0.14)');
  if (fraction > 0) roundRect(ctx, 872, 86, 220 * fraction, 16, 8, clockColour);
  label(ctx, `💡 x${game.hintsLeft}`, 1170, 94, 22, PALETTE.cream, FONT_UI);
}

/** One framed picture with its markers, hint pulse and cursor mirrors. */
function drawPanel(ctx, game, panel, view) {
  const x = panel === 0 ? PANEL.leftX : PANEL.rightX;
  const y = PANEL.top;
  roundRect(ctx, x - 10, y - 10, PANEL.width + 20, PANEL.height + 20, 22, 'rgba(0,0,0,0.4)');
  roundRect(ctx, x - 8, y - 8, PANEL.width + 16, PANEL.height + 16, 20, PALETTE.panelFrame);
  strokeRoundRect(ctx, x - 8, y - 8, PANEL.width + 16, PANEL.height + 16, 20, PALETTE.panelFrameEdge, 3);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL.width, PANEL.height, 12);
  ctx.clip();
  ctx.translate(x, y);
  game.scene.paint(ctx, panel, game.elapsed);
  drawMarkers(ctx, game);
  drawParticles(ctx, game);
  if (game.wrongMark && game.wrongMark.panel === panel && game.elapsed < game.wrongMark.until) {
    const { x: wx, y: wy } = game.wrongMark;
    const fade = Math.min(1, (game.wrongMark.until - game.elapsed) * 2.4);
    ctx.globalAlpha = fade;
    ring(ctx, wx, wy, 22, PALETTE.wrong, 6);
    line(ctx, wx - 12, wy - 12, wx + 12, wy + 12, PALETTE.wrong, 6);
    line(ctx, wx + 12, wy - 12, wx - 12, wy + 12, PALETTE.wrong, 6);
    ctx.globalAlpha = 1;
  }
  if (view.cursor && game.screen === SCREEN_PLAY && !game.paused) {
    const own = view.cursor.panel === panel;
    ring(ctx, view.cursor.x, view.cursor.y, 26, own ? 'rgba(255,246,227,0.95)' : 'rgba(76,201,240,0.8)', own ? 3.5 : 3);
    circle(ctx, view.cursor.x, view.cursor.y, 3, own ? PALETTE.cream : PALETTE.hint);
    if (own) line(ctx, view.cursor.x + 18, view.cursor.y + 18, view.cursor.x + 34, view.cursor.y + 34, PALETTE.cream, 5);
  }
  ctx.restore();
  label(ctx, panel === 0 ? 'ORIGINAL' : 'TWIN', x + PANEL.width / 2, y + PANEL.height + 26,
    16, PALETTE.muted, FONT_UI);
}

/** Golden rings (with a tick) around every difference found so far. */
function drawMarkers(ctx, game) {
  game.scene.differences.forEach((diff, i) => {
    if (!game.found[i]) return;
    const age = game.elapsed - game.foundAt[i];
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
    const radius = Math.max(diff.r, 26) * pop;
    ring(ctx, diff.x, diff.y, radius + 5, 'rgba(255,255,255,0.9)', 7);
    ring(ctx, diff.x, diff.y, radius + 5, PALETTE.foundEdge, 4);
    circle(ctx, diff.x + radius * 0.72, diff.y - radius * 0.72, 13, PALETTE.found);
    ring(ctx, diff.x + radius * 0.72, diff.y - radius * 0.72, 13, PALETTE.foundEdge, 3);
    label(ctx, '✓', diff.x + radius * 0.72, diff.y - radius * 0.72 + 1, 16, PALETTE.ink, FONT_UI);
  });
  if (game.hintIndex >= 0 && game.elapsed < game.hintUntil) {
    const diff = game.scene.differences[game.hintIndex];
    const pulse = 30 + Math.sin(game.elapsed * 7) * 8;
    ctx.save();
    ctx.setLineDash([9, 7]);
    ring(ctx, diff.x, diff.y, pulse, PALETTE.hint, 5);
    ctx.restore();
    star(ctx, diff.x, diff.y - pulse - 14, 11, PALETTE.hint);
  }
}

/** Golden sparks flying off the most recent find, on both panels. */
function drawParticles(ctx, game) {
  for (const p of game.particles) {
    const life = 1 - (game.elapsed - p.born) / p.life;
    circle(ctx, p.x, p.y, p.size * life + 0.6, `rgba(255,210,63,${Math.max(0, life)})`);
  }
}

/** The badge between the panels: how many differences still hide. */
function drawRemainingBadge(ctx, game) {
  const cx = STAGE.width / 2;
  const cy = PANEL.top + PANEL.height / 2;
  circle(ctx, cx, cy + 5, 44, 'rgba(0,0,0,0.4)');
  circle(ctx, cx, cy, 44, game.remaining === 0 ? PALETTE.teal : PALETTE.coral);
  ring(ctx, cx, cy, 44, PALETTE.cream, 4);
  label(ctx, String(game.remaining), cx, cy - 10, 44, '#ffffff', FONT);
  label(ctx, game.remaining === 1 ? 'LEFT' : 'LEFT', cx, cy + 22, 16, '#ffffff', FONT_UI);
  label(ctx, 'hiding', cx, cy + 68, 15, PALETTE.muted, FONT_UI, 'center', 'normal');
}

/** Bottom strip: banner message, buttons and the controls reminder. */
function drawBottom(ctx, game, view) {
  const bannerActive = game.elapsed < game.bannerUntil && game.banner;
  const message = bannerActive
    ? game.banner
    : `Click a difference in either picture — ${game.remaining} still hiding. Wrong clicks cost a heart and 5 seconds.`;
  label(ctx, message, STAGE.width / 2, 598, 21, bannerActive ? PALETTE.gold : PALETTE.muted, FONT_UI);
  for (const button of layoutButtons(game, view.muted)) {
    drawButton(ctx, button, view.hoverId === button.id);
  }
  label(ctx, 'Mouse: click a difference  ·  H hint  ·  P pause  ·  R restart  ·  M sound  ·  Arrow keys + Enter also hunt',
    STAGE.width / 2, 698, 16, 'rgba(203,184,232,0.75)', FONT_UI, 'center', 'normal');
}

/** A centred card with a dimmed stage behind it. */
function drawCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(15,9,32,0.62)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const x = (STAGE.width - w) / 2;
  const y = (STAGE.height - h) / 2;
  roundRect(ctx, x, y + 8, w, h, 26, 'rgba(0,0,0,0.45)');
  roundRect(ctx, x, y, w, h, 26, '#2e2150');
  strokeRoundRect(ctx, x, y, w, h, 26, PALETTE.gold, 3);
  return { x, y };
}

/** Title overlay: name, how to play, picture picker and the start button. */
function drawTitle(ctx, game, view) {
  const { y } = drawCard(ctx, 860, 560);
  label(ctx, '🏮 Twin Lanterns 🏮', STAGE.width / 2, y + 62, 58, PALETTE.cream, FONT);
  label(ctx, 'S P O T   T H E   D I F F E R E N C E', STAGE.width / 2, y + 112, 20, PALETTE.gold, FONT_UI);
  const lines = [
    'Two pictures, near-identical twins. Seven differences hide in each pair.',
    'Click a difference in either picture to circle it. Find all seven before',
    'the clock runs out — wrong clicks cost a heart and five seconds.',
    'Three hints per picture, six pictures, and a streak bonus for sharp eyes.',
  ];
  lines.forEach((text, i) => label(ctx, text, STAGE.width / 2, y + 158 + i * 30, 20, PALETTE.muted, FONT_UI, 'center', 'normal'));
  label(ctx, 'Or jump straight to a picture:', STAGE.width / 2, y + 292, 18, PALETTE.cream, FONT_UI);
  for (const button of layoutButtons(game, view.muted)) {
    drawButton(ctx, button, view.hoverId === button.id);
  }
  if (game.bestScore > 0) label(ctx, `Best score this session: ${game.bestScore}`, STAGE.width / 2, y + 532, 17, PALETTE.muted, FONT_UI);
}

/** Scene-cleared overlay with the time bonus. */
function drawClear(ctx, game, view) {
  const { y } = drawCard(ctx, 620, 380);
  label(ctx, '🎉 Picture cleared!', STAGE.width / 2, y + 66, 44, PALETTE.cream, FONT);
  label(ctx, `All 7 differences found in ${game.scene.name}.`, STAGE.width / 2, y + 122, 21, PALETTE.muted, FONT_UI, 'center', 'normal');
  label(ctx, `Time bonus +${game.lastClearBonus}   ·   Score ${game.score}`, STAGE.width / 2, y + 164, 24, PALETTE.gold, FONT_UI);
  label(ctx, `Next: ${SCENES[game.sceneIndex + 1].name} — ${SCENES[game.sceneIndex + 1].blurb}`,
    STAGE.width / 2, y + 208, 18, PALETTE.muted, FONT_UI, 'center', 'normal');
  for (const button of layoutButtons(game, view.muted)) drawButton(ctx, button, view.hoverId === button.id);
}

/** Whole-game victory overlay with run statistics. */
function drawWin(ctx, game, view) {
  const { y } = drawCard(ctx, 680, 420);
  label(ctx, '🏆 Sharpest eyes in town!', STAGE.width / 2, y + 70, 42, PALETTE.cream, FONT);
  label(ctx, 'All six pictures cleared — every twin exposed.', STAGE.width / 2, y + 124, 21, PALETTE.muted, FONT_UI, 'center', 'normal');
  label(ctx, `Final score ${game.score}`, STAGE.width / 2, y + 182, 36, PALETTE.gold, FONT);
  label(ctx, `${game.totalFound} differences found  ·  ${game.totalMistakes} wrong clicks`,
    STAGE.width / 2, y + 230, 20, PALETTE.cream, FONT_UI);
  for (let i = 0; i < 5; i += 1) star(ctx, STAGE.width / 2 - 88 + i * 44, y + 278, 17, PALETTE.gold);
  for (const button of layoutButtons(game, view.muted)) drawButton(ctx, button, view.hoverId === button.id);
}

/** Out-of-time / out-of-hearts overlay. */
function drawOver(ctx, game, view) {
  const { y } = drawCard(ctx, 640, 400);
  const title = game.overReason === 'hearts' ? '💔 Out of hearts!' : '⏰ Out of time!';
  label(ctx, title, STAGE.width / 2, y + 72, 44, PALETTE.cream, FONT);
  label(ctx, `${game.remaining} ${game.remaining === 1 ? 'difference was' : 'differences were'} still hiding in ${game.scene.name}.`,
    STAGE.width / 2, y + 130, 21, PALETTE.muted, FONT_UI, 'center', 'normal');
  label(ctx, `Score ${game.score}  ·  Found ${game.foundCount} of ${RULES.differencesPerScene}`,
    STAGE.width / 2, y + 180, 24, PALETTE.gold, FONT_UI);
  label(ctx, 'The twins keep their secrets — this time.', STAGE.width / 2, y + 224, 18, PALETTE.muted, FONT_UI, 'center', 'normal');
  for (const button of layoutButtons(game, view.muted)) drawButton(ctx, button, view.hoverId === button.id);
}

/** Pause overlay. */
function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(15,9,32,0.55)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  label(ctx, '⏸ Paused', STAGE.width / 2, STAGE.height / 2 - 24, 52, PALETTE.cream, FONT);
  label(ctx, 'Press P or the Resume button to keep hunting.', STAGE.width / 2, STAGE.height / 2 + 30, 20, PALETTE.muted, FONT_UI, 'center', 'normal');
}

/**
 * Draw the whole stage. `view` carries the cursor position (panel-local),
 * the hovered button id and the mute flag from the input layer.
 */
export function drawGame(ctx, game, view) {
  drawBackdrop(ctx, game.elapsed);
  drawHeader(ctx, game);
  drawPanel(ctx, game, 0, view);
  drawPanel(ctx, game, 1, view);
  drawRemainingBadge(ctx, game);
  if (game.screen === SCREEN_PLAY) drawBottom(ctx, game, view);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game, view);
  if (game.screen === SCREEN_CLEAR) drawClear(ctx, game, view);
  if (game.screen === SCREEN_WIN) drawWin(ctx, game, view);
  if (game.screen === SCREEN_OVER) drawOver(ctx, game, view);
  if (game.paused && game.screen === SCREEN_PLAY) drawPaused(ctx);
  void ellipse;
}
