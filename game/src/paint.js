// Canvas painting primitives shared by every scene painter. Each helper takes
// the 2D context first and draws one shape; scenes compose them into pictures.
// All coordinates are panel-local (560x440) unless a caller translates first.

/** Fill a rounded rectangle. */
export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Stroke a rounded rectangle. */
export function strokeRoundRect(ctx, x, y, w, h, r, stroke, width) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Fill a circle. */
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Fill an ellipse (rx, ry are the two radii, rot an optional rotation). */
export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Stroke a circle outline. */
export function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Fill a triangle from three points. */
export function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Fill any polygon from a flat [x1, y1, x2, y2, ...] list. */
export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Stroke a straight line with round caps. */
export function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Stroke a quadratic curve (for strings, ropes, hills and smiles). */
export function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A vertical linear gradient filling the whole panel. */
export function skyGradient(ctx, stops, height = 440) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, colour] of stops) gradient.addColorStop(at, colour);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 560, height);
}

/** A five-pointed star centred on (x, y). */
export function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A heart centred on (x, y), roughly 2r wide. */
export function heart(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.6, y, x - r * 0.9, y - r * 1.2, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 1.2, x + r * 1.6, y, x, y + r * 0.9);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A puffy cloud made of overlapping circles, centred near (x, y). */
export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 42 * scale, 17 * scale, fill);
  circle(ctx, x - 26 * scale, y + 3 * scale, 16 * scale, fill);
  circle(ctx, x + 4 * scale, y - 10 * scale, 21 * scale, fill);
  circle(ctx, x + 30 * scale, y + 2 * scale, 15 * scale, fill);
}

/** A round-canopied tree: trunk plus three leaf blobs, base at (x, y). */
export function tree(ctx, x, y, scale, leaf, trunk = '#6b4632') {
  roundRect(ctx, x - 5 * scale, y - 52 * scale, 10 * scale, 52 * scale, 4 * scale, trunk);
  circle(ctx, x, y - 78 * scale, 34 * scale, leaf);
  circle(ctx, x - 26 * scale, y - 58 * scale, 24 * scale, leaf);
  circle(ctx, x + 26 * scale, y - 58 * scale, 24 * scale, leaf);
}

/** A pine tree: three stacked triangles, base at (x, y). */
export function pine(ctx, x, y, scale, leaf, trunk = '#5a3d2b') {
  roundRect(ctx, x - 4 * scale, y - 26 * scale, 8 * scale, 26 * scale, 3 * scale, trunk);
  triangle(ctx, x - 30 * scale, y - 22 * scale, x + 30 * scale, y - 22 * scale, x, y - 74 * scale, leaf);
  triangle(ctx, x - 24 * scale, y - 52 * scale, x + 24 * scale, y - 52 * scale, x, y - 98 * scale, leaf);
  triangle(ctx, x - 17 * scale, y - 80 * scale, x + 17 * scale, y - 80 * scale, x, y - 118 * scale, leaf);
}

/** A paper lantern hanging from (x, y): cap, ribbed oval body, tassel. */
export function lantern(ctx, x, y, r, body, rib = 'rgba(0,0,0,0.18)') {
  line(ctx, x, y - r * 1.55, x, y - r * 0.92, '#3a2b20', 2.5);
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 2;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.34, 'rgba(255,255,255,0.35)');
  ctx.restore();
  roundRect(ctx, x - r * 0.34, y - r * 1.08, r * 0.68, r * 0.22, 3, '#8a5a2b');
  roundRect(ctx, x - r * 0.34, y + r * 0.88, r * 0.68, r * 0.22, 3, '#8a5a2b');
  line(ctx, x, y + r * 1.1, x, y + r * 1.45, '#d90429', 3);
  circle(ctx, x, y + r * 1.5, r * 0.12, '#ffd23f');
}

/** A simple house with a pitched roof, base centre at (x, y). */
export function house(ctx, x, y, w, h, wall, roof) {
  roundRect(ctx, x - w / 2, y - h, w, h, 4, wall);
  triangle(ctx, x - w / 2 - 10, y - h + 4, x + w / 2 + 10, y - h + 4, x, y - h - h * 0.55, roof);
}

/** A lit window with a cross frame. */
export function windowPane(ctx, x, y, w, h, glow = '#ffe9a3') {
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 3, glow);
  line(ctx, x, y - h / 2, x, y + h / 2, 'rgba(90,60,30,0.55)', 2.5);
  line(ctx, x - w / 2, y, x + w / 2, y, 'rgba(90,60,30,0.55)', 2.5);
}

/** Scattered deterministic stars across the top of a night sky. */
export function starField(ctx, rand, count, maxY, colour = '#fff3c4') {
  for (let i = 0; i < count; i += 1) {
    const x = rand() * 560;
    const y = rand() * maxY;
    const r = 1 + rand() * 1.9;
    circle(ctx, x, y, r, colour);
  }
}

/** A soft ground shadow ellipse. */
export function shadow(ctx, x, y, rx, ry = rx * 0.22) {
  ellipse(ctx, x, y, rx, ry, 'rgba(20,12,40,0.22)');
}

/** Centred text with an optional dark outline for legibility. */
export function label(ctx, text, x, y, size, fill, font, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
