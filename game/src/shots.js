// Screenshot staging behind ?shot=play|harbour|win. Each scene drives the real
// game rules (starting a run, clicking actual difference coordinates) and then
// freezes the clock, so a screenshot is a frame a player could really reach
// and the same query always renders the same picture.

import { SCREEN_WIN } from './game.js';

/** Click the listed differences of the current scene through the real rules. */
function findDifferences(game, indexes) {
  for (const index of indexes) {
    const diff = game.scene.differences[index];
    game.clickAt(diff.x, diff.y, index % 2);
  }
}

/** Settle animations: markers popped, banner shown, sparks mid-flight. */
function settle(game, seconds) {
  game.elapsed += seconds;
  game.particles = [];
}

/**
 * Stage the named screenshot on a fresh game and return the view state the
 * renderer should use (a parked magnifier cursor for the play shots).
 */
export function stageShot(name, game) {
  const sceneMatch = /^scene([1-6])$/.exec(name || '');
  if (sceneMatch) {
    // Any single picture mid-hunt, for checking each scene's art.
    game.startAt(Number(sceneMatch[1]) - 1);
    findDifferences(game, [0, 2]);
    settle(game, 0.9);
    game.bannerUntil = game.elapsed + 3;
    return { cursor: null, hoverId: null };
  }
  if (name === 'title') {
    game.toTitle();
    return { cursor: null, hoverId: null };
  }
  if (name === 'harbour') {
    // Second picture, two found, five still hiding, one hint pulsing.
    game.startAt(1);
    game.score = 840;
    findDifferences(game, [2, 3]);
    game.timeLeft = 118;
    game.useHint();
    settle(game, 0.9);
    game.hintUntil = game.elapsed + 2;
    game.bannerUntil = game.elapsed + 3;
    return { cursor: { x: 196, y: 92, panel: 0 }, hoverId: null };
  }
  if (name === 'win') {
    // Final picture fully circled under the victory card.
    game.startAt(5);
    game.score = 5210;
    game.totalFound = 35;
    findDifferences(game, [0, 1, 2, 3, 4, 5, 6]);
    game.screen = SCREEN_WIN;
    game.totalFound = 42;
    game.totalMistakes = 3;
    settle(game, 1.2);
    return { cursor: null, hoverId: null };
  }
  // Default 'play': the cover — first picture, three circled, four hiding,
  // streak running, magnifier hovering over the rooftop cat.
  game.startRun();
  findDifferences(game, [0, 3, 6]);
  game.timeLeft = 141;
  settle(game, 0.9);
  game.bannerUntil = game.elapsed + 3;
  return { cursor: { x: 392, y: 196, panel: 0 }, hoverId: null };
}
