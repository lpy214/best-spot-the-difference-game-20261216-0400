// The six pictures. Each scene is a painter that draws the same picture twice:
// variant 0 is the left-hand original, variant 1 the right-hand twin, and the
// seven places where the painter branches on `variant` are exactly the seven
// differences listed beside it (panel-local x, y, and a click radius).
// Everything is drawn with canvas shapes — no image files — and every random
// scatter uses a fixed seed, so both panels match pixel for pixel apart from
// the seven planted changes.

import { seededRandom } from './config.js';
import {
  circle, cloud, curve, ellipse, heart, house, label, lantern, line, pine,
  polygon, ring, roundRect, shadow, skyGradient, star, starField, tree,
  triangle, windowPane,
} from './paint.js';
import { FONT } from './config.js';

/** A sitting cat silhouette with glowing eyes, base at (x, y). */
function sittingCat(ctx, x, y, scale, body) {
  ellipse(ctx, x, y - 14 * scale, 17 * scale, 15 * scale, body);
  circle(ctx, x + 4 * scale, y - 34 * scale, 12 * scale, body);
  triangle(ctx, x - 6 * scale, y - 42 * scale, x - 2 * scale, y - 54 * scale, x + 3 * scale, y - 43 * scale, body);
  triangle(ctx, x + 8 * scale, y - 44 * scale, x + 14 * scale, y - 54 * scale, x + 16 * scale, y - 41 * scale, body);
  curve(ctx, x - 15 * scale, y - 6 * scale, x - 34 * scale, y - 10 * scale, x - 30 * scale, y - 30 * scale, body, 6 * scale);
  circle(ctx, x + 1 * scale, y - 35 * scale, 1.9 * scale, '#ffe66d');
  circle(ctx, x + 9 * scale, y - 35 * scale, 1.9 * scale, '#ffe66d');
}

/** A gull drawn as two arcs, centred on (x, y). */
function gull(ctx, x, y, scale, colour) {
  curve(ctx, x - 16 * scale, y, x - 7 * scale, y - 9 * scale, x, y - 1 * scale, colour, 3 * scale);
  curve(ctx, x, y - 1 * scale, x + 7 * scale, y - 9 * scale, x + 16 * scale, y, colour, 3 * scale);
}

// ---------------------------------------------------------------- scene one
function paintLanternFestival(ctx, variant, t) {
  skyGradient(ctx, [[0, '#1d1440'], [0.55, '#3b2566'], [1, '#6d2a5e']]);
  starField(ctx, seededRandom(11), 90, 230);
  // Moon: full on the left, a crescent on the right. (difference 1)
  circle(ctx, 478, 58, 30, '#fff2c9');
  circle(ctx, 466, 48, 6, '#f0dcab');
  circle(ctx, 490, 70, 4.5, '#f0dcab');
  if (variant === 1) circle(ctx, 494, 46, 27, '#241850');
  // Distant rooftops.
  ctx.fillStyle = '#2a1c4e';
  ctx.fillRect(0, 268, 560, 172);
  for (const [x, w, h] of [[-10, 130, 66], [105, 110, 92], [205, 140, 58], [335, 120, 84], [445, 130, 64]]) {
    triangle(ctx, x - 8, 268 - h + 34, x + w + 8, 268 - h + 34, x + w / 2, 268 - h, '#241743');
    ctx.fillStyle = '#2a1c4e';
    ctx.fillRect(x, 268 - h + 34, w, h);
  }
  const rand = seededRandom(23);
  for (let i = 0; i < 26; i += 1) {
    windowPane(ctx, 18 + rand() * 524, 226 + rand() * 92, 13, 17, rand() > 0.4 ? '#ffd98a' : '#8a6fd6');
  }
  // Festival banner across the top centre; its emblem changes. (difference 2)
  line(ctx, 196, 34, 364, 34, '#120b2a', 4);
  roundRect(ctx, 224, 36, 112, 74, 8, '#a4133c');
  roundRect(ctx, 232, 44, 96, 58, 6, '#c9184a');
  if (variant === 0) star(ctx, 280, 73, 24, '#ffd23f');
  else heart(ctx, 280, 73, 19, '#ffd23f');
  lantern(ctx, 210, 66, 15, '#ff8fa3');
  lantern(ctx, 350, 66, 15, '#ffd166');
  // Two swooping strings of small lanterns.
  const stringA = [[16, 96], [92, 128], [176, 140], [262, 138], [348, 122], [436, 100], [522, 84]];
  const stringB = [[30, 196], [118, 222], [214, 230], [316, 226], [414, 210], [506, 188]];
  const colours = ['#ff6b5e', '#ffd166', '#2ec4b6', '#ff8fa3', '#f4a261'];
  curve(ctx, 0, 84, 280, 176, 560, 66, 'rgba(10,6,26,0.8)', 3);
  curve(ctx, 0, 182, 280, 262, 560, 172, 'rgba(10,6,26,0.8)', 3);
  stringA.forEach(([x, y], i) => {
    // One orange lantern on the upper string is missing on the right. (difference 3)
    if (variant === 1 && i === 5) return;
    lantern(ctx, x, y + 16, 14, i === 5 ? '#ff9f1c' : colours[i % colours.length]);
  });
  stringB.forEach(([x, y], i) => lantern(ctx, x, y + 15, 13, colours[(i + 2) % colours.length]));
  // The big foreground lantern changes colour. (difference 4)
  const glow = ctx.createRadialGradient(112, 196, 8, 112, 196, 96);
  glow.addColorStop(0, 'rgba(255,209,102,0.5)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 96, 224, 200);
  lantern(ctx, 112, 196, 40, variant === 0 ? '#e63946' : '#2a9d8f');
  label(ctx, '福', 112, 198, 34, '#fff3c4', FONT);
  // A cat watches from a rooftop — only on the left. (difference 5)
  if (variant === 0) sittingCat(ctx, 392, 214, 0.85, '#4a3577');
  // Market stalls along the bottom.
  for (const [x, awning] of [[70, '#e63946'], [218, '#2a9d8f'], [366, '#f4a261'], [492, '#7b5ea7']]) {
    roundRect(ctx, x - 58, 336, 116, 66, 5, '#4a2c4f');
    for (let s = 0; s < 6; s += 1) {
      // The first stall's awning stripes change colour. (difference 6)
      const stripe = s % 2 === 0 ? (x === 70 && variant === 1 ? '#7b5ea7' : awning) : '#fff1d6';
      polygon(ctx, [x - 66 + s * 22, 338, x - 44 + s * 22, 338, x - 38 + s * 22, 306, x - 58 + s * 22, 306], stripe);
    }
    for (let jar = 0; jar < 4; jar += 1) {
      roundRect(ctx, x - 42 + jar * 26, 356, 17, 24, 5, colours[(jar + x) % colours.length]);
      circle(ctx, x - 33 + jar * 26, 352, 6, '#ffd166');
    }
    lantern(ctx, x - 52, 322, 10, '#ffd166');
    lantern(ctx, x + 52, 322, 10, '#ff8fa3');
  }
  // Crowd silhouettes and one balloon, which changes colour. (difference 7)
  const crowd = seededRandom(37);
  for (let i = 0; i < 15; i += 1) {
    const x = 16 + i * 37 + crowd() * 10;
    circle(ctx, x, 424, 13 + crowd() * 4, '#150d2e');
    ellipse(ctx, x, 446, 17, 12, '#150d2e');
  }
  line(ctx, 508, 404, 496, 352, 'rgba(255,246,227,0.75)', 2);
  ellipse(ctx, 494, 326, 19, 24, variant === 0 ? '#ff5d8f' : '#4cc9f0');
  ellipse(ctx, 487, 316, 6, 9, 'rgba(255,255,255,0.45)');
  void t;
}

// ---------------------------------------------------------------- scene two
function paintHarbourMorning(ctx, variant, t) {
  skyGradient(ctx, [[0, '#8ecae6'], [0.45, '#cdeac0'], [0.62, '#ffe5b4']], 300);
  circle(ctx, 84, 66, 34, '#ffd166');
  ring(ctx, 84, 66, 44, 'rgba(255,209,102,0.45)', 7);
  cloud(ctx, 330, 56, 1, 'rgba(255,255,255,0.92)');
  cloud(ctx, 500, 110, 0.75, 'rgba(255,255,255,0.85)');
  // A whole cloud is missing on the right. (difference 1)
  if (variant === 0) cloud(ctx, 196, 92, 0.9, 'rgba(255,255,255,0.95)');
  gull(ctx, 150, 140, 1, '#33566b');
  gull(ctx, 262, 118, 0.8, '#33566b');
  // An extra gull flies on the left only. (difference 2)
  if (variant === 0) gull(ctx, 368, 84, 1.05, '#274b5f');
  // Sea.
  const sea = ctx.createLinearGradient(0, 252, 0, 440);
  sea.addColorStop(0, '#219ebc');
  sea.addColorStop(1, '#126782');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 252, 560, 188);
  line(ctx, 0, 252, 560, 252, 'rgba(255,255,255,0.55)', 3);
  const waves = seededRandom(41);
  for (let i = 0; i < 42; i += 1) {
    const x = waves() * 540 + 8;
    const y = 266 + waves() * 158;
    curve(ctx, x, y, x + 12, y - 5, x + 26, y, 'rgba(255,255,255,0.4)', 2.5);
  }
  ellipse(ctx, 84, 292, 56, 7, 'rgba(255,209,102,0.4)');
  ellipse(ctx, 84, 318, 40, 6, 'rgba(255,209,102,0.3)');
  // Headland and lighthouse; its stripes change colour. (difference 3)
  polygon(ctx, [398, 440, 420, 300, 486, 262, 560, 286, 560, 440], '#5a7d5a');
  polygon(ctx, [398, 440, 420, 300, 470, 276, 500, 440], '#4c6b4c');
  const stripeColour = variant === 0 ? '#e63946' : '#2a9d8f';
  polygon(ctx, [462, 268, 494, 268, 490, 150, 466, 150], '#fff6e3');
  polygon(ctx, [464, 232, 492, 232, 491, 202, 465, 202], stripeColour);
  polygon(ctx, [466, 178, 490, 178, 490, 152, 466, 152], stripeColour);
  roundRect(ctx, 460, 128, 36, 24, 4, '#33566b');
  circle(ctx, 478, 140, 8, '#ffe66d');
  triangle(ctx, 456, 130, 500, 130, 478, 106, '#274b5f');
  windowPane(ctx, 478, 218, 12, 16, '#33566b');
  // The big fishing boat; its sail changes colour. (difference 4)
  shadow(ctx, 252, 356, 86, 10);
  polygon(ctx, [176, 322, 330, 322, 304, 356, 202, 356], '#8a4b2a');
  polygon(ctx, [176, 322, 330, 322, 322, 334, 186, 334], '#a85f36');
  line(ctx, 252, 322, 252, 196, '#5a3d2b', 6);
  triangle(ctx, 260, 204, 260, 314, 322, 314, variant === 0 ? '#fff6e3' : '#ff9f1c');
  triangle(ctx, 244, 216, 244, 314, 192, 314, '#f4e3c2');
  line(ctx, 252, 196, 330, 322, 'rgba(60,40,25,0.6)', 2);
  line(ctx, 252, 196, 176, 322, 'rgba(60,40,25,0.6)', 2);
  triangle(ctx, 252, 196, 252, 214, 276, 205, '#e63946');
  circle(ctx, 226, 340, 7, '#ffe66d');
  circle(ctx, 256, 340, 7, '#ffe66d');
  circle(ctx, 286, 340, 7, '#ffe66d');
  // A small rowing boat is missing on the right. (difference 5)
  if (variant === 0) {
    polygon(ctx, [62, 344, 148, 344, 132, 366, 78, 366], '#2a9d8f');
    roundRect(ctx, 92, 330, 28, 14, 4, '#f4a261');
    line(ctx, 118, 340, 156, 364, '#8a5a2b', 4);
  }
  // A striped buoy bobs in the foreground — left only. (difference 6)
  if (variant === 0) {
    polygon(ctx, [384, 388, 412, 388, 404, 362, 392, 362], '#e63946');
    roundRect(ctx, 389, 372, 18, 7, 2, '#fff6e3');
    circle(ctx, 398, 356, 6, '#ffd166');
    ellipse(ctx, 398, 392, 26, 5, 'rgba(255,255,255,0.45)');
  }
  // Dock with crates and a flag that changes colour. (difference 7)
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 398, 560, 42);
  for (let plank = 0; plank < 9; plank += 1) line(ctx, plank * 66, 398, plank * 66, 440, 'rgba(60,38,20,0.5)', 3);
  line(ctx, 0, 398, 560, 398, '#5a3d2b', 5);
  roundRect(ctx, 452, 362, 44, 38, 4, '#b07d4f');
  roundRect(ctx, 500, 372, 40, 28, 4, '#96683f');
  line(ctx, 452, 362, 496, 400, 'rgba(90,58,32,0.6)', 3);
  line(ctx, 496, 362, 452, 400, 'rgba(90,58,32,0.6)', 3);
  line(ctx, 52, 400, 52, 296, '#5a3d2b', 5);
  triangle(ctx, 52, 296, 52, 322, 92, 309, variant === 0 ? '#e63946' : '#7b5ea7');
  circle(ctx, 52, 292, 6, '#ffd166');
  void t;
}

// -------------------------------------------------------------- scene three
function paintGardenTeaParty(ctx, variant, t) {
  skyGradient(ctx, [[0, '#aee7ff'], [0.6, '#d8f3dc'], [1, '#fef9c3']]);
  circle(ctx, 498, 58, 30, '#ffd166');
  for (let ray = 0; ray < 8; ray += 1) {
    const a = (ray * Math.PI) / 4 + 0.4;
    line(ctx, 498 + Math.cos(a) * 40, 58 + Math.sin(a) * 40, 498 + Math.cos(a) * 54, 58 + Math.sin(a) * 54, '#ffb703', 5);
  }
  cloud(ctx, 150, 54, 0.95, 'rgba(255,255,255,0.95)');
  cloud(ctx, 356, 84, 0.7, 'rgba(255,255,255,0.9)');
  // Rolling hills and a picket fence.
  ellipse(ctx, 90, 330, 300, 130, '#95d5b2');
  ellipse(ctx, 490, 340, 300, 140, '#74c69d');
  ctx.fillStyle = '#40916c';
  ctx.fillRect(0, 330, 560, 110);
  for (let picket = 0; picket < 14; picket += 1) {
    const x = 14 + picket * 40;
    roundRect(ctx, x, 238, 15, 74, 4, '#fff6e3');
    triangle(ctx, x, 240, x + 15, 240, x + 7.5, 226, '#fff6e3');
  }
  line(ctx, 0, 258, 560, 258, '#e8dcc3', 7);
  line(ctx, 0, 292, 560, 292, '#e8dcc3', 7);
  // A bird perches on the fence — left only. (difference 1)
  if (variant === 0) {
    ellipse(ctx, 486, 214, 17, 13, '#4cc9f0');
    circle(ctx, 500, 202, 10, '#4cc9f0');
    triangle(ctx, 508, 200, 522, 205, 508, 210, '#ffb703');
    circle(ctx, 503, 200, 2.4, '#17301f');
    polygon(ctx, [472, 210, 452, 196, 458, 218], '#4361ee');
    ellipse(ctx, 486, 216, 10, 7, '#90e0ef');
  }
  // The big apple tree; one apple is missing on the right. (difference 2)
  roundRect(ctx, 96, 238, 26, 130, 10, '#7a4a2b');
  curve(ctx, 108, 262, 66, 220, 44, 188, '#7a4a2b', 13);
  curve(ctx, 110, 252, 156, 214, 186, 184, '#7a4a2b', 12);
  circle(ctx, 110, 150, 78, '#2d6a4f');
  circle(ctx, 48, 190, 50, '#40916c');
  circle(ctx, 176, 188, 52, '#40916c');
  circle(ctx, 110, 116, 54, '#52b788');
  const apples = [[70, 132], [132, 104], [168, 158], [92, 196], [150, 208], [44, 176]];
  apples.forEach(([x, y], i) => {
    if (variant === 1 && i === 1) return;
    circle(ctx, x, y, 10, '#e63946');
    ellipse(ctx, x - 3, y - 4, 3.5, 5, 'rgba(255,255,255,0.5)');
    line(ctx, x, y - 10, x + 3, y - 16, '#5a3d2b', 2.5);
  });
  // Picnic blanket and tea table.
  polygon(ctx, [196, 440, 452, 440, 414, 356, 238, 356], '#fff1d6');
  for (let stripe = 0; stripe < 5; stripe += 1) {
    polygon(ctx, [222 + stripe * 46, 440, 244 + stripe * 46, 440, 232 + stripe * 40, 356, 214 + stripe * 40, 356], 'rgba(230,57,70,0.35)');
  }
  shadow(ctx, 324, 402, 108, 12);
  roundRect(ctx, 238, 330, 172, 14, 6, '#fff6e3');
  line(ctx, 258, 344, 248, 400, '#8a5a2b', 7);
  line(ctx, 390, 344, 400, 400, '#8a5a2b', 7);
  // The teapot changes colour. (difference 3)
  const pot = variant === 0 ? '#ff5d8f' : '#4361ee';
  ellipse(ctx, 292, 306, 34, 26, pot);
  triangle(ctx, 262, 300, 238, 284, 264, 318, pot);
  curve(ctx, 324, 292, 350, 300, 326, 322, pot, 8);
  circle(ctx, 292, 278, 8, '#ffd166');
  ellipse(ctx, 280, 296, 10, 14, 'rgba(255,255,255,0.4)');
  // Cake stand; its cherry is missing on the right. (difference 4)
  line(ctx, 368, 330, 368, 312, '#b08968', 6);
  ellipse(ctx, 368, 312, 42, 8, '#e8dcc3');
  roundRect(ctx, 336, 282, 64, 28, 6, '#fff0f3');
  roundRect(ctx, 336, 282, 64, 11, 5, '#ff8fa3');
  for (const x of [348, 368, 388]) circle(ctx, x, 296, 5, '#ff5d8f');
  if (variant === 0) {
    circle(ctx, 368, 272, 9, '#c9184a');
    curve(ctx, 368, 264, 376, 254, 384, 256, '#2d6a4f', 3);
  }
  // Cups and a jam jar.
  for (const x of [252, 404]) {
    roundRect(ctx, x - 13, 314, 26, 16, 5, '#4cc9f0');
    curve(ctx, x + 13, 318, x + 24, 322, x + 13, 328, '#4cc9f0', 4);
  }
  roundRect(ctx, 318, 308, 20, 22, 5, '#ffb703');
  roundRect(ctx, 318, 308, 20, 7, 3, '#e63946');
  // A butterfly changes colour. (difference 5)
  const wing = variant === 0 ? '#ff9f1c' : '#9d4edd';
  ellipse(ctx, 436, 128, 19, 13, wing, -0.6);
  ellipse(ctx, 466, 128, 19, 13, wing, 0.6);
  ellipse(ctx, 440, 150, 14, 10, wing, 0.5);
  ellipse(ctx, 462, 150, 14, 10, wing, -0.5);
  ellipse(ctx, 451, 140, 5, 17, '#3a2b20');
  curve(ctx, 451, 124, 440, 108, 432, 106, '#3a2b20', 2.5);
  curve(ctx, 451, 124, 462, 108, 470, 106, '#3a2b20', 2.5);
  circle(ctx, 438, 126, 4, '#fff6e3');
  circle(ctx, 464, 126, 4, '#fff6e3');
  // Flower beds; one big bloom changes colour. (difference 6)
  const flowers = seededRandom(53);
  const petalColours = ['#ff5d8f', '#ffd166', '#c77dff', '#ff8fa3', '#ffffff'];
  for (let i = 0; i < 34; i += 1) {
    const x = 12 + flowers() * 536;
    const y = 386 + flowers() * 46;
    if (x > 200 && x < 450 && y > 398) continue;
    const c = petalColours[Math.floor(flowers() * petalColours.length)];
    for (let p = 0; p < 5; p += 1) {
      const a = (p * Math.PI * 2) / 5;
      circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, c);
    }
    circle(ctx, x, y, 4, '#ffb703');
  }
  const bigBloom = variant === 0 ? '#e63946' : '#ffd166';
  for (let p = 0; p < 6; p += 1) {
    const a = (p * Math.PI * 2) / 6;
    circle(ctx, 76 + Math.cos(a) * 13, 382 + Math.sin(a) * 13, 11, bigBloom);
  }
  circle(ctx, 76, 382, 9, '#7a4a2b');
  line(ctx, 76, 394, 76, 428, '#2d6a4f', 6);
  // A watering can changes colour. (difference 7)
  const can = variant === 0 ? '#2a9d8f' : '#e63946';
  roundRect(ctx, 472, 376, 46, 40, 8, can);
  triangle(ctx, 472, 386, 440, 362, 476, 402, can);
  circle(ctx, 438, 360, 9, can);
  curve(ctx, 518, 384, 542, 396, 518, 410, can, 7);
  ellipse(ctx, 495, 376, 15, 6, 'rgba(0,0,0,0.18)');
  void t;
}

// --------------------------------------------------------------- scene four
function paintSnowyCabin(ctx, variant, t) {
  skyGradient(ctx, [[0, '#14213d'], [0.55, '#35507a'], [1, '#7fa8c9']]);
  starField(ctx, seededRandom(67), 80, 190);
  circle(ctx, 66, 56, 24, '#f1faee');
  circle(ctx, 58, 48, 5, '#d8e2dc');
  // Far mountains with snowy caps.
  polygon(ctx, [-20, 300, 110, 130, 240, 300], '#46648c');
  polygon(ctx, [150, 300, 300, 104, 450, 300], '#3d5a80');
  polygon(ctx, [360, 300, 480, 146, 580, 300], '#46648c');
  polygon(ctx, [272, 146, 300, 104, 330, 148, 314, 136, 300, 152, 286, 134], '#ffffff');
  polygon(ctx, [88, 164, 110, 130, 134, 166, 118, 154, 106, 168], '#ffffff');
  polygon(ctx, [458, 178, 480, 146, 504, 180, 488, 166, 474, 180], '#ffffff');
  // Snowfield.
  ctx.fillStyle = '#eef6fb';
  ctx.fillRect(0, 300, 560, 140);
  ellipse(ctx, 120, 322, 190, 34, '#ffffff');
  ellipse(ctx, 470, 330, 180, 36, '#ffffff');
  // Pine forest edges.
  pine(ctx, 46, 356, 1.15, '#1b4332');
  pine(ctx, 516, 360, 1.25, '#1b4332');
  pine(ctx, 478, 344, 0.9, '#2d6a4f');
  pine(ctx, 84, 340, 0.85, '#2d6a4f');
  for (const [x, y] of [[46, 300], [516, 302], [478, 300], [84, 300]]) {
    ellipse(ctx, x, y, 20, 7, 'rgba(255,255,255,0.85)');
  }
  // One pine wears a golden star — left only. (difference 1)
  if (variant === 0) star(ctx, 46, 218, 15, '#ffd23f');
  // An owl watches from the right-hand pine — left only. (difference 2)
  if (variant === 0) {
    ellipse(ctx, 516, 258, 15, 19, '#8a5a2b');
    circle(ctx, 510, 250, 7, '#fff6e3');
    circle(ctx, 522, 250, 7, '#fff6e3');
    circle(ctx, 510, 250, 3, '#221a33');
    circle(ctx, 522, 250, 3, '#221a33');
    triangle(ctx, 512, 258, 520, 258, 516, 264, '#ffb703');
    triangle(ctx, 502, 240, 506, 228, 512, 240, '#8a5a2b');
    triangle(ctx, 520, 240, 526, 228, 530, 240, '#8a5a2b');
  }
  // The cabin, its chimney, and smoke: one puff is missing. (difference 3)
  shadow(ctx, 210, 404, 118, 13);
  house(ctx, 210, 402, 176, 112, '#8a5a2b', '#5a3d2b');
  for (let log = 0; log < 5; log += 1) line(ctx, 126, 316 + log * 20, 294, 316 + log * 20, 'rgba(70,44,24,0.55)', 4);
  polygon(ctx, [104, 296, 316, 296, 210, 222], '#ffffff');
  polygon(ctx, [118, 296, 302, 296, 210, 234], '#6b4632');
  roundRect(ctx, 252, 226, 30, 52, 4, '#7a4a2b');
  roundRect(ctx, 248, 218, 38, 13, 4, '#ffffff');
  circle(ctx, 268, 196, 13, 'rgba(255,255,255,0.85)');
  circle(ctx, 282, 172, 17, 'rgba(255,255,255,0.75)');
  if (variant === 0) circle(ctx, 302, 144, 22, 'rgba(255,255,255,0.65)');
  // Door, wreath, and windows; one window goes dark. (difference 4)
  roundRect(ctx, 192, 330, 40, 72, 8, '#5a3d2b');
  circle(ctx, 224, 368, 4, '#ffd166');
  ring(ctx, 212, 348, 12, '#2d6a4f', 7);
  circle(ctx, 212, 336, 4, '#e63946');
  circle(ctx, 222, 354, 4, '#e63946');
  circle(ctx, 202, 354, 4, '#e63946');
  windowPane(ctx, 152, 344, 38, 42, variant === 0 ? '#ffe9a3' : '#35507a');
  windowPane(ctx, 268, 344, 38, 42, '#ffe9a3');
  ellipse(ctx, 210, 404, 104, 10, 'rgba(255,255,255,0.9)');
  // Wood pile and a lantern post whose light goes out. (difference 5)
  for (let row = 0; row < 3; row += 1) {
    for (let log = 0; log < 3 - row; log += 1) {
      circle(ctx, 322 + log * 24 + row * 12, 392 - row * 20, 11, '#b07d4f');
      ring(ctx, 322 + log * 24 + row * 12, 392 - row * 20, 6, '#8a5a2b', 2.5);
    }
  }
  line(ctx, 392, 408, 392, 316, '#3a2b20', 7);
  curve(ctx, 392, 316, 392, 300, 410, 300, '#3a2b20', 6);
  if (variant === 0) {
    const glow = ctx.createRadialGradient(412, 322, 4, 412, 322, 52);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(356, 266, 112, 112);
  }
  roundRect(ctx, 398, 304, 28, 36, 6, '#3a2b20');
  roundRect(ctx, 403, 309, 18, 26, 4, variant === 0 ? '#ffd166' : '#5a6b7a');
  triangle(ctx, 394, 306, 430, 306, 412, 290, '#3a2b20');
  // The snowman; its scarf changes colour. (difference 6)
  shadow(ctx, 468, 424, 52, 9);
  circle(ctx, 468, 392, 38, '#ffffff');
  circle(ctx, 468, 336, 27, '#ffffff');
  circle(ctx, 468, 296, 19, '#ffffff');
  circle(ctx, 461, 292, 3, '#221a33');
  circle(ctx, 475, 292, 3, '#221a33');
  triangle(ctx, 468, 298, 496, 304, 468, 308, '#ff8500');
  curve(ctx, 458, 308, 468, 314, 478, 308, '#221a33', 2.5);
  circle(ctx, 468, 336, 4, '#221a33');
  circle(ctx, 468, 354, 4, '#221a33');
  line(ctx, 444, 332, 404, 306, '#7a4a2b', 6);
  line(ctx, 492, 332, 528, 310, '#7a4a2b', 6);
  const scarf = variant === 0 ? '#e63946' : '#2a9d8f';
  roundRect(ctx, 444, 310, 48, 15, 7, scarf);
  roundRect(ctx, 478, 322, 15, 40, 6, scarf);
  line(ctx, 478, 352, 493, 352, 'rgba(255,255,255,0.6)', 4);
  roundRect(ctx, 446, 262, 44, 9, 4, '#221a33');
  roundRect(ctx, 454, 232, 28, 32, 5, '#221a33');
  roundRect(ctx, 454, 256, 28, 8, 3, '#e63946');
  // A sled changes colour. (difference 7)
  const sled = variant === 0 ? '#e63946' : '#4361ee';
  curve(ctx, 96, 424, 170, 424, 196, 408, '#8a5a2b', 6);
  line(ctx, 104, 412, 104, 424, '#8a5a2b', 5);
  line(ctx, 164, 412, 164, 424, '#8a5a2b', 5);
  for (let slat = 0; slat < 4; slat += 1) roundRect(ctx, 92 + slat * 24, 402, 19, 10, 4, sled);
  curve(ctx, 190, 406, 216, 396, 228, 404, '#c9184a', 3.5);
  // Falling snow, identical in both panels.
  const flakes = seededRandom(71);
  for (let i = 0; i < 70; i += 1) circle(ctx, flakes() * 560, flakes() * 440, 1.6 + flakes() * 2.2, 'rgba(255,255,255,0.85)');
  void t;
}

// --------------------------------------------------------------- scene five
function paintDesertOasis(ctx, variant, t) {
  skyGradient(ctx, [[0, '#ff9e6d'], [0.5, '#ffc98b'], [0.72, '#ffe8c2']], 320);
  circle(ctx, 452, 86, 38, '#ffdf6b');
  ring(ctx, 452, 86, 52, 'rgba(255,183,3,0.4)', 9);
  cloud(ctx, 120, 66, 0.85, 'rgba(255,240,220,0.8)');
  gull(ctx, 180, 120, 0.9, '#7a4a2b');
  // An extra bird crosses the sky on the left. (difference 1)
  if (variant === 0) gull(ctx, 286, 82, 1.1, '#5a3d2b');
  // Layered dunes.
  ellipse(ctx, 60, 350, 340, 120, '#f2c078');
  ellipse(ctx, 520, 360, 340, 130, '#eab676');
  ctx.fillStyle = '#f7cf8f';
  ctx.fillRect(0, 356, 560, 84);
  ellipse(ctx, 280, 368, 330, 52, '#f7cf8f');
  curve(ctx, 20, 330, 160, 300, 320, 332, 'rgba(190,130,70,0.5)', 4);
  curve(ctx, 260, 352, 400, 322, 545, 350, 'rgba(190,130,70,0.45)', 4);
  // The oasis pool with a lily whose flower changes colour. (difference 2)
  ellipse(ctx, 168, 402, 128, 32, '#2ec4b6');
  ellipse(ctx, 168, 398, 112, 26, '#48cae4');
  ellipse(ctx, 130, 394, 44, 8, 'rgba(255,255,255,0.5)');
  ellipse(ctx, 216, 408, 34, 7, 'rgba(255,255,255,0.4)');
  ellipse(ctx, 118, 404, 20, 8, '#2d6a4f');
  ellipse(ctx, 196, 392, 16, 7, '#40916c');
  const lily = variant === 0 ? '#ff5d8f' : '#ffffff';
  for (let p = 0; p < 5; p += 1) {
    const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
    ellipse(ctx, 118 + Math.cos(a) * 9, 398 + Math.sin(a) * 6, 8, 6, lily, a);
  }
  circle(ctx, 118, 398, 5, '#ffd166');
  // Palm trees; one coconut is missing on the right. (difference 3)
  const palm = (x, y, scale, lean) => {
    curve(ctx, x, y, x + lean * 30 * scale, y - 80 * scale, x + lean * 52 * scale, y - 150 * scale, '#8a5a2b', 13 * scale);
    const topX = x + lean * 52 * scale;
    const topY = y - 150 * scale;
    for (let frond = 0; frond < 7; frond += 1) {
      const a = Math.PI * (0.08 + frond * 0.14);
      curve(ctx, topX, topY, topX + Math.cos(a) * 62 * scale, topY - Math.sin(a) * 44 * scale - 14 * scale,
        topX + Math.cos(a) * 96 * scale, topY - Math.sin(a) * 30 * scale + 30 * scale, '#2d6a4f', 7 * scale);
    }
    return [topX, topY];
  };
  const [palmX, palmY] = palm(84, 396, 1.05, 1);
  palm(508, 404, 0.85, -1);
  circle(ctx, palmX - 12, palmY + 12, 10, '#6b4632');
  circle(ctx, palmX + 13, palmY + 14, 10, '#6b4632');
  if (variant === 0) circle(ctx, palmX + 1, palmY + 24, 10, '#7a4a2b');
  // A flowering cactus; its flower is missing on the right. (difference 4)
  roundRect(ctx, 34, 300, 30, 96, 15, '#2d6a4f');
  roundRect(ctx, 8, 330, 20, 44, 10, '#2d6a4f');
  roundRect(ctx, 8, 362, 34, 18, 9, '#2d6a4f');
  roundRect(ctx, 64, 322, 20, 40, 10, '#40916c');
  roundRect(ctx, 50, 350, 34, 18, 9, '#40916c');
  for (const x of [42, 50, 58]) line(ctx, x, 312, x, 384, 'rgba(255,255,255,0.35)', 2.5);
  if (variant === 0) {
    for (let p = 0; p < 6; p += 1) {
      const a = (p * Math.PI * 2) / 6;
      circle(ctx, 49 + Math.cos(a) * 10, 292 + Math.sin(a) * 10, 8, '#ff5d8f');
    }
    circle(ctx, 49, 292, 6, '#ffd166');
  }
  // The camel, whose saddle blanket changes colour. (difference 5)
  shadow(ctx, 330, 404, 82, 11);
  for (const [x, bend] of [[292, 0], [316, 8], [352, -6], [372, 4]]) {
    line(ctx, x, 348, x + bend, 400, '#c98d54', 11);
    ellipse(ctx, x + bend, 402, 11, 6, '#b07d4f');
  }
  ellipse(ctx, 332, 330, 62, 34, '#dda15e');
  ellipse(ctx, 312, 306, 30, 24, '#dda15e');
  curve(ctx, 378, 322, 404, 288, 402, 252, '#dda15e', 21);
  ellipse(ctx, 408, 244, 24, 15, '#dda15e', 0.35);
  circle(ctx, 398, 232, 8, '#c98d54');
  circle(ctx, 414, 240, 3.2, '#3a2b20');
  ellipse(ctx, 426, 252, 10, 7, '#e9c08a');
  curve(ctx, 272, 322, 256, 348, 262, 374, '#c98d54', 7);
  circle(ctx, 263, 380, 8, '#8a5a2b');
  const blanket = variant === 0 ? '#c9184a' : '#5a189a';
  polygon(ctx, [292, 300, 348, 300, 358, 344, 284, 344], blanket);
  polygon(ctx, [292, 300, 348, 300, 352, 318, 288, 318], '#ffd166');
  for (let tassel = 0; tassel < 5; tassel += 1) line(ctx, 292 + tassel * 15, 344, 292 + tassel * 15, 358, '#ffd166', 4);
  star(ctx, 320, 330, 11, '#ffe66d');
  // The tent; its pennant is missing on the right. (difference 6)
  shadow(ctx, 472, 404, 74, 10);
  polygon(ctx, [404, 402, 472, 282, 540, 402], '#bc6c25');
  polygon(ctx, [404, 402, 472, 282, 472, 402], '#dda15e');
  polygon(ctx, [448, 402, 472, 330, 496, 402], '#5a3d2b');
  polygon(ctx, [448, 402, 472, 330, 462, 402], '#7a4a2b');
  line(ctx, 472, 282, 472, 248, '#5a3d2b', 5);
  if (variant === 0) triangle(ctx, 472, 248, 472, 272, 508, 260, '#e63946');
  for (const x of [424, 448, 496, 520]) line(ctx, x, 402, x + (x < 472 ? -16 : 16), 420, 'rgba(90,58,32,0.7)', 3);
  // Clay pots by the pool; one changes colour. (difference 7)
  const potColour = variant === 0 ? '#bc6c25' : '#2a9d8f';
  ellipse(ctx, 300, 408, 20, 24, potColour);
  roundRect(ctx, 288, 380, 24, 12, 5, potColour);
  ellipse(ctx, 338, 416, 15, 18, '#9c6644');
  roundRect(ctx, 329, 394, 18, 10, 4, '#9c6644');
  curve(ctx, 284, 404, 268, 412, 284, 424, potColour, 6);
  void t;
}

// ---------------------------------------------------------------- scene six
function paintClocktowerMarket(ctx, variant, t) {
  skyGradient(ctx, [[0, '#7fc8f8'], [0.6, '#cdeffd'], [1, '#fff3d6']], 330);
  circle(ctx, 70, 58, 27, '#ffd166');
  cloud(ctx, 168, 52, 0.8, 'rgba(255,255,255,0.95)');
  cloud(ctx, 452, 66, 0.9, 'rgba(255,255,255,0.92)');
  // Side buildings.
  house(ctx, 92, 402, 150, 190, '#f4a261', '#bc4749');
  house(ctx, 472, 402, 150, 210, '#e9c46a', '#9c6644');
  for (const [x, y] of [[58, 262], [126, 262], [58, 322], [438, 244], [506, 244], [438, 306], [506, 306]]) {
    windowPane(ctx, x, y, 34, 44, '#bde0fe');
    roundRect(ctx, x - 22, y + 24, 44, 10, 4, '#8a5a2b');
    for (let f = 0; f < 4; f += 1) circle(ctx, x - 14 + f * 10, y + 22, 5, f % 2 ? '#ff5d8f' : '#ffd166');
  }
  // A cat sits in an upstairs window — left only. (difference 1)
  if (variant === 0) sittingCat(ctx, 126, 284, 0.72, '#3a2b20');
  // The clock tower; its flag changes colour. (difference 2)
  shadow(ctx, 280, 408, 92, 11);
  roundRect(ctx, 226, 150, 108, 254, 6, '#e8dcc3');
  roundRect(ctx, 226, 150, 26, 254, 6, 'rgba(160,120,80,0.35)');
  for (let course = 0; course < 7; course += 1) line(ctx, 226, 186 + course * 34, 334, 186 + course * 34, 'rgba(160,120,80,0.4)', 3);
  polygon(ctx, [212, 154, 348, 154, 280, 62], '#38618c');
  polygon(ctx, [212, 154, 280, 62, 280, 154], '#2f527a');
  line(ctx, 280, 62, 280, 26, '#5a3d2b', 5);
  triangle(ctx, 280, 26, 280, 50, 318, 38, variant === 0 ? '#e63946' : '#2a9d8f');
  circle(ctx, 280, 24, 6, '#ffd166');
  // The clock itself tells a different time. (difference 3)
  circle(ctx, 280, 196, 42, '#fff6e3');
  ring(ctx, 280, 196, 42, '#38618c', 7);
  for (let tick = 0; tick < 12; tick += 1) {
    const a = (tick * Math.PI) / 6;
    line(ctx, 280 + Math.cos(a) * 32, 196 + Math.sin(a) * 32, 280 + Math.cos(a) * 37, 196 + Math.sin(a) * 37, '#38618c', 3.5);
  }
  const hourAngle = variant === 0 ? -Math.PI / 3 : (2.6 * Math.PI) / 6 - Math.PI / 2;
  const minuteAngle = variant === 0 ? Math.PI / 3 : (7 * Math.PI) / 6 - Math.PI / 2;
  line(ctx, 280, 196, 280 + Math.cos(hourAngle) * 21, 196 + Math.sin(hourAngle) * 21, '#221a33', 7);
  line(ctx, 280, 196, 280 + Math.cos(minuteAngle) * 31, 196 + Math.sin(minuteAngle) * 31, '#221a33', 5);
  circle(ctx, 280, 196, 6, '#e63946');
  // Arched door and a round window.
  roundRect(ctx, 256, 332, 48, 72, 20, '#6b4632');
  circle(ctx, 296, 370, 4, '#ffd166');
  circle(ctx, 280, 282, 17, '#bde0fe');
  ring(ctx, 280, 282, 17, '#38618c', 5);
  line(ctx, 280, 265, 280, 299, '#38618c', 4);
  line(ctx, 263, 282, 297, 282, '#38618c', 4);
  // Bunting strung across the square; one pennant changes colour. (difference 4)
  const bunting = ['#e63946', '#ffd166', '#2a9d8f', '#ff8fa3', '#4361ee'];
  curve(ctx, 8, 168, 140, 226, 238, 196, 'rgba(58,43,32,0.7)', 3);
  curve(ctx, 322, 196, 430, 228, 552, 164, 'rgba(58,43,32,0.7)', 3);
  for (let i = 0; i < 7; i += 1) {
    const x = 34 + i * 30;
    const y = 182 + Math.sin((i / 6) * Math.PI) * 22;
    triangle(ctx, x, y, x + 22, y - 3, x + 11, y + 24, i === 3 && variant === 1 ? '#ffffff' : bunting[i % bunting.length]);
  }
  for (let i = 0; i < 7; i += 1) {
    const x = 342 + i * 30;
    const y = 204 + Math.sin((i / 6) * Math.PI) * 20 - i * 3;
    triangle(ctx, x, y, x + 22, y - 3, x + 11, y + 24, bunting[(i + 2) % bunting.length]);
  }
  // Market stalls; the left awning changes colour. (difference 5)
  ctx.fillStyle = '#d9c7a7';
  ctx.fillRect(0, 402, 560, 38);
  for (let stone = 0; stone < 8; stone += 1) ellipse(ctx, 40 + stone * 70, 420, 30, 8, 'rgba(160,130,90,0.4)');
  for (const [x, awning] of [[96, variant === 0 ? '#2a9d8f' : '#ff8500'], [464, '#c9184a']]) {
    roundRect(ctx, x - 62, 356, 124, 48, 5, '#8a5a2b');
    for (let s = 0; s < 6; s += 1) {
      polygon(ctx, [x - 70 + s * 24, 358, x - 46 + s * 24, 358, x - 40 + s * 24, 326, x - 60 + s * 24, 326],
        s % 2 === 0 ? awning : '#fff6e3');
    }
    for (let crate = 0; crate < 3; crate += 1) {
      roundRect(ctx, x - 50 + crate * 38, 366, 32, 24, 4, '#b07d4f');
      for (let fruit = 0; fruit < 3; fruit += 1) {
        circle(ctx, x - 40 + crate * 38 + fruit * 11, 364, 7, ['#e63946', '#ffb703', '#70e000'][(crate + fruit) % 3]);
      }
    }
  }
  // A bicycle leans by the right stall — left only. (difference 6)
  if (variant === 0) {
    ring(ctx, 356, 404, 21, '#33566b', 5);
    ring(ctx, 414, 404, 21, '#33566b', 5);
    line(ctx, 356, 404, 384, 368, '#e63946', 6);
    line(ctx, 384, 368, 414, 404, '#e63946', 6);
    line(ctx, 384, 368, 378, 404, '#e63946', 6);
    line(ctx, 356, 404, 378, 404, '#e63946', 5);
    line(ctx, 378, 404, 384, 368, '#e63946', 5);
    line(ctx, 372, 362, 394, 362, '#3a2b20', 6);
    line(ctx, 414, 404, 408, 366, '#33566b', 5);
    curve(ctx, 396, 364, 408, 356, 420, 364, '#3a2b20', 5);
    roundRect(ctx, 398, 372, 30, 20, 4, '#b07d4f');
    circle(ctx, 406, 370, 6, '#ff5d8f');
    circle(ctx, 418, 370, 6, '#ffd166');
  }
  // Pigeons pecking in the square; one extra on the left. (difference 7)
  const pigeon = (x, y, flip) => {
    ellipse(ctx, x, y, 16, 11, '#8d99ae');
    circle(ctx, x + 14 * flip, y - 9, 8, '#6c7a89');
    triangle(ctx, x + 20 * flip, y - 9, x + 30 * flip, y - 6, x + 20 * flip, y - 3, '#ffb703');
    polygon(ctx, [x - 14 * flip, y - 2, x - 30 * flip, y - 10, x - 26 * flip, y + 4], '#6c7a89');
    ellipse(ctx, x, y - 2, 10, 6, '#a8b6c4');
    line(ctx, x - 4, y + 10, x - 4, y + 17, '#e63946', 3);
    line(ctx, x + 5, y + 10, x + 5, y + 17, '#e63946', 3);
  };
  pigeon(196, 414, 1);
  pigeon(248, 426, -1);
  if (variant === 0) pigeon(150, 428, 1);
  void t;
}

/** The six scenes in play order, easiest first. */
export const SCENES = [
  {
    id: 'lantern-festival', name: 'Lantern Festival', seconds: 180,
    blurb: 'A night market under strings of paper lanterns.',
    paint: paintLanternFestival,
    differences: [
      { x: 478, y: 58, r: 32, label: 'the moon' },
      { x: 280, y: 73, r: 34, label: 'the banner emblem' },
      { x: 436, y: 116, r: 26, label: 'a missing lantern' },
      { x: 112, y: 196, r: 44, label: 'the big lantern' },
      { x: 392, y: 196, r: 30, label: 'the rooftop cat' },
      { x: 70, y: 322, r: 36, label: 'the stall awning' },
      { x: 494, y: 326, r: 28, label: 'the balloon' },
    ],
  },
  {
    id: 'harbour-morning', name: 'Harbour Morning', seconds: 170,
    blurb: 'Fishing boats, a lighthouse and a striped buoy.',
    paint: paintHarbourMorning,
    differences: [
      { x: 196, y: 92, r: 38, label: 'a missing cloud' },
      { x: 368, y: 84, r: 28, label: 'an extra gull' },
      { x: 478, y: 196, r: 34, label: 'the lighthouse stripes' },
      { x: 292, y: 262, r: 40, label: 'the big sail' },
      { x: 105, y: 348, r: 36, label: 'a missing rowing boat' },
      { x: 398, y: 374, r: 28, label: 'the buoy' },
      { x: 70, y: 309, r: 28, label: 'the dock flag' },
    ],
  },
  {
    id: 'garden-tea-party', name: 'Garden Tea Party', seconds: 160,
    blurb: 'Apples, a teapot, cake and one very proud butterfly.',
    paint: paintGardenTeaParty,
    differences: [
      { x: 492, y: 208, r: 30, label: 'the fence bird' },
      { x: 132, y: 104, r: 24, label: 'a missing apple' },
      { x: 292, y: 304, r: 40, label: 'the teapot' },
      { x: 368, y: 272, r: 24, label: 'the cake cherry' },
      { x: 451, y: 138, r: 34, label: 'the butterfly' },
      { x: 76, y: 382, r: 32, label: 'the big bloom' },
      { x: 490, y: 392, r: 36, label: 'the watering can' },
    ],
  },
  {
    id: 'snowy-cabin', name: 'Snowy Cabin', seconds: 150,
    blurb: 'Woodsmoke, a snowman and something watching from the pines.',
    paint: paintSnowyCabin,
    differences: [
      { x: 46, y: 218, r: 26, label: 'the pine-top star' },
      { x: 516, y: 254, r: 28, label: 'the owl' },
      { x: 302, y: 144, r: 30, label: 'a smoke puff' },
      { x: 152, y: 344, r: 30, label: 'the dark window' },
      { x: 412, y: 320, r: 30, label: 'the lantern light' },
      { x: 470, y: 330, r: 34, label: 'the snowman scarf' },
      { x: 128, y: 406, r: 38, label: 'the sled' },
    ],
  },
  {
    id: 'desert-oasis', name: 'Desert Oasis', seconds: 140,
    blurb: 'A camel, a tent and cool water under the palms.',
    paint: paintDesertOasis,
    differences: [
      { x: 286, y: 82, r: 28, label: 'an extra bird' },
      { x: 118, y: 398, r: 28, label: 'the lily flower' },
      { x: 139, y: 270, r: 28, label: 'a missing coconut' },
      { x: 49, y: 292, r: 26, label: 'the cactus flower' },
      { x: 320, y: 322, r: 38, label: 'the saddle blanket' },
      { x: 488, y: 260, r: 28, label: 'the tent pennant' },
      { x: 300, y: 402, r: 30, label: 'the clay pot' },
    ],
  },
  {
    id: 'clocktower-market', name: 'Clocktower Market', seconds: 130,
    blurb: 'Bunting, pigeons and a clock that cannot agree with itself.',
    paint: paintClocktowerMarket,
    differences: [
      { x: 126, y: 264, r: 30, label: 'the window cat' },
      { x: 297, y: 38, r: 28, label: 'the tower flag' },
      { x: 280, y: 196, r: 44, label: 'the clock hands' },
      { x: 135, y: 214, r: 28, label: 'a bunting pennant' },
      { x: 96, y: 342, r: 38, label: 'the market awning' },
      { x: 385, y: 388, r: 42, label: 'the bicycle' },
      { x: 150, y: 424, r: 28, label: 'an extra pigeon' },
    ],
  },
];
