import { useEffect, useState } from 'react';

/** Seconds that advance while playing. Starts paused for people who prefer less motion. */
export function useClock() {
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 30) { const dt = Math.min(now - last, 100) / 1000; last = now; setTime((t) => t + dt); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  return { time, playing, setPlaying };
}

/** The point a fraction `u` (0..1, wrapping) of the way along a line through the points. */
export function along(path: readonly (readonly number[])[], u: number): number[] {
  const lengths = path.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - path[i]![k]!)));
  let d = (((u % 1) + 1) % 1) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    const l = lengths[i]!;
    if (d <= l) return path[i]!.map((v, k) => v + ((path[i + 1]![k]! - v) * d) / (l || 1));
    d -= l;
  }
  return [...path[path.length - 1]!];
}
