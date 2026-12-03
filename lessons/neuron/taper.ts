import * as THREE from 'three';

/** A tube along a smooth line whose thickness changes: `radius(u)` for u from 0 to 1. */
export function taper(points: THREE.Vector3[], radius: (u: number) => number, along = 40, round = 12) {
  const curve = new THREE.CatmullRomCurve3(points);
  const g = new THREE.TubeGeometry(curve, along, 1, round, false);
  const p = g.getAttribute('position'), c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= along; i++) {
    curve.getPointAt(i / along, c);
    const r = radius(i / along);
    for (let j = 0; j <= round; j++) {
      const k = i * (round + 1) + j;
      q.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  g.computeVertexNormals();
  return g;
}
