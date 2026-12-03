/**
 * A school figure: reshapes the BodyParts3D skin so that the front of the pelvis is plain and smooth.
 * Changes positions and normals in place and takes the backs of the flattened folds out of the triangle list. Any lesson that shows the skin must use this.
 */
// Height (m) -> how far forward the middle of the smooth surface reaches.
const MIDDLE = [[0.735, 0.0], [0.755, 0.008], [0.78, 0.028], [0.81, 0.048], [0.85, 0.064], [0.89, 0.077], [0.93, 0.090], [0.95, 0.095]];
const SIDE = 0.07, WIDE = 0.075, LOW = 0.69, HIGH = 0.935;

function middle(y) {
  if (y <= MIDDLE[0][0]) return MIDDLE[0][1];
  for (let i = 1; i < MIDDLE.length; i++) {
    const [y1, z1] = MIDDLE[i], [y0, z0] = MIDDLE[i - 1];
    if (y <= y1) return z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
  }
  return MIDDLE.at(-1)[1];
}
function surface(x, y) {
  const t = Math.min(1, Math.abs(x) / WIDE), blend = t * t * (3 - 2 * t), m = middle(y);
  return m + (Math.max(SIDE, m) - m) * blend;
}

export function smoothPelvis(positions, normals, indices) {
  const flat = new Set();
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (Math.abs(x) >= WIDE || y <= LOW || y >= HIGH) continue;
    const limit = surface(x, y);
    // In the middle everything in front is laid flat on one surface, folds included; further out only what sticks out.
    const core = Math.abs(x) < 0.055 && y > 0.766 && y < 0.9 && z > -0.02;
    if (!core && z < limit - 0.004) continue;
    positions[i + 2] = core ? limit : Math.min(z, limit);
    if (core) flat.add(i / 3);
    const e = 0.004;
    const dx = (surface(x + e, y) - surface(x - e, y)) / (2 * e), dy = (surface(x, y + e) - surface(x, y - e)) / (2 * e);
    const long = Math.hypot(dx, dy, 1);
    normals[i] = -dx / long; normals[i + 1] = -dy / long; normals[i + 2] = 1 / long;
  }
  // Folds laid flat leave triangles on top of each other, which show as patches through see-through skin.
  // Keep one layer: front-facing ones only, largest first, and none that others already cover.
  const x = (v) => positions[v * 3], y = (v) => positions[v * 3 + 1];
  const area = ([a, b, c]) => (x(b) - x(a)) * (y(c) - y(a)) - (y(b) - y(a)) * (x(c) - x(a));
  const inside = (px, py, [a, b, c]) => {
    const side = (u, v) => (x(v) - x(u)) * (py - y(u)) - (y(v) - y(u)) * (px - x(u));
    return side(a, b) >= -1e-9 && side(b, c) >= -1e-9 && side(c, a) >= -1e-9;
  };
  const folded = [];
  let kept = 0;
  for (let t = 0; t < indices.length; t += 3) {
    const tri = [indices[t], indices[t + 1], indices[t + 2]];
    if (tri.every((v) => flat.has(v))) { folded.push(tri); continue; }
    for (const v of tri) indices[kept++] = v;
  }
  const layer = [];
  for (const tri of folded.filter((t) => area(t) > 0).sort((p, q) => area(q) - area(p))) {
    const [a, b, c] = tri;
    const spots = [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]].map((w) => [(w[0] * x(a) + w[1] * x(b) + w[2] * x(c)) / (w[0] + w[1] + w[2]), (w[0] * y(a) + w[1] * y(b) + w[2] * y(c)) / (w[0] + w[1] + w[2])]);
    if (spots.every(([px, py]) => layer.some((other) => inside(px, py, other)))) continue;
    layer.push(tri);
    for (const v of tri) indices[kept++] = v;
  }
  indices.length = kept;
}
