/**
 * The flat face left where a structure is cut: the outline where a mesh crosses the plane x = at, filled in.
 * Points are in the mesh's own coordinates.
 */
import * as THREE from 'three';

export function section(positions: ArrayLike<number>, index: ArrayLike<number>, at: number): number[] {
  const points: THREE.Vector2[] = [], ids = new Map<string, number>(), links: number[][] = [];
  // Where one edge crosses the plane; the two triangles that share the edge get the same point.
  const cross = (a: number, b: number) => {
    const [i, j] = a < b ? [a, b] : [b, a];
    const key = `${i},${j}`;
    let id = ids.get(key);
    if (id === undefined) {
      const x0 = positions[i * 3]!, t = (at - x0) / (positions[j * 3]! - x0);
      id = points.push(new THREE.Vector2(
        positions[i * 3 + 2]! + t * (positions[j * 3 + 2]! - positions[i * 3 + 2]!),
        positions[i * 3 + 1]! + t * (positions[j * 3 + 1]! - positions[i * 3 + 1]!))) - 1;
      ids.set(key, id);
      links.push([]);
    }
    return id;
  };
  for (let f = 0; f < index.length; f += 3) {
    const tri = [index[f]!, index[f + 1]!, index[f + 2]!];
    const over = tri.map((v) => positions[v * 3]! > at);
    const ends = [0, 1, 2].filter((k) => over[k] !== over[(k + 1) % 3]).map((k) => cross(tri[k]!, tri[(k + 1) % 3]!));
    if (ends.length === 2) { links[ends[0]!]!.push(ends[1]!); links[ends[1]!]!.push(ends[0]!); }
  }
  // Join the pieces into closed outlines.
  const used = new Set<number>(), loops: THREE.Vector2[][] = [];
  for (let s = 0; s < points.length; s++) {
    if (used.has(s)) continue;
    const loop: THREE.Vector2[] = [];
    for (let v: number | undefined = s; v !== undefined; v = links[v]!.find((n) => !used.has(n))) { used.add(v); loop.push(points[v]!); }
    if (loop.length > 2) loops.push(loop);
  }
  const inside = (p: THREE.Vector2, loop: THREE.Vector2[]) => loop.reduce((odd, a, i) => {
    const b = loop[(i + 1) % loop.length]!;
    return (a.y > p.y) !== (b.y > p.y) && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x) ? !odd : odd;
  }, false);
  // An outline inside another is a hole in it.
  const depth = loops.map((l, i) => loops.filter((o, j) => i !== j && inside(l[0]!, o)).length);
  const out: number[] = [];
  loops.forEach((outer, i) => {
    if (depth[i]! % 2) return;
    const holes = loops.filter((h, j) => depth[j] === depth[i]! + 1 && inside(h[0]!, outer));
    const all = [outer, ...holes].flat();
    for (const face of THREE.ShapeUtils.triangulateShape([...outer], holes.map((h) => [...h]))) {
      const [a, b, c] = face.map((k) => all[k]!) as [THREE.Vector2, THREE.Vector2, THREE.Vector2];
      // Wound to face +x.
      const turn = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      for (const p of turn < 0 ? [a, b, c] : [a, c, b]) out.push(at, p.y, p.x);
    }
  });
  return out;
}
