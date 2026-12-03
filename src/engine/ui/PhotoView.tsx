import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Label } from '../types';
import { Lens, lensSize } from './Lens';

interface View { k: number; x: number; y: number }
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const MAX = 5;

/** A photograph that fills its space and can be dragged and pinched. The chosen part is shown large in a circle. */
export function PhotoView({ image, size, alt, scale, labels, chosen, onChoose }: { image: string; size: [number, number]; alt: string; /** A real length on the picture: how many of its pixels it covers. */ scale?: { px: number; text: string }; labels: Label[]; chosen: string | null; onChoose: (id: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [moving, setMoving] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // At zoom 1 the picture is as large as it can be while every label stays on screen.
  const contain = Math.min(area.w / size[0], area.h / size[1]);
  const labelled = Math.min(...labels.map((l) => Math.min(
    (area.w / 2 - 20) / (Math.abs(l.at[0] - size[0] / 2) || 1),
    (area.h / 2 - 20) / (Math.abs(l.at[1] - size[1] / 2) || 1),
  )));
  const base = Math.max(contain, Math.min(Math.max(area.w / size[0], area.h / size[1]), contain * 1.45, labelled)) || 0;
  const w = size[0] * base, h = size[1] * base;

  /** Keeps the picture from being dragged off the screen. */
  const fit = useCallback((v: View): View => {
    const k = clamp(v.k, contain && base ? Math.min(1, contain / base) : 1, MAX);
    const roomX = Math.max(0, (w * k - area.w) / 2), roomY = Math.max(0, (h * k - area.h) / 2);
    return { k, x: clamp(v.x, -roomX, roomX), y: clamp(v.y, -roomY, roomY) };
  }, [area.w, area.h, w, h, base, contain]);

  useEffect(() => { setView(fit({ k: 1, x: 0, y: 0 })); }, [image, fit]);
  // A new choice returns to the whole picture, so its place can be seen.
  useEffect(() => {
    if (chosen) setView(fit({ k: 1, x: 0, y: 0 }));
    // Only a new choice moves the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen]);
  const part = labels.find((x) => x.id === chosen);
  const shownAt = base * view.k;
  // Three times larger than on the picture, but not so far that a small photograph turns to blur.
  const closeUp = Math.max(shownAt * 1.8, Math.min(shownAt * 3.2, 1.5));

  const zoom = (factor: number, at = { x: 0, y: 0 }) => setView((v) => {
    const k = fit({ ...v, k: v.k * factor }).k, r = k / v.k;
    return fit({ k, x: at.x - (at.x - v.x) * r, y: at.y - (at.y - v.y) * r });
  });
  const fromCentre = (x: number, y: number) => { const b = box.current!.getBoundingClientRect(); return { x: x - b.left - b.width / 2, y: y - b.top - b.height / 2 }; };

  useEffect(() => {
    const el = box.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), fromCentre(e.clientX, e.clientY)); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  const down = (e: ReactPointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    setMoving(true);
  };
  const move = (e: ReactPointerEvent) => {
    const last = pointers.current.get(e.pointerId);
    if (!last) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, now);
    if (other) {
      const before = Math.hypot(last.x - other.x, last.y - other.y), after = Math.hypot(now.x - other.x, now.y - other.y);
      if (before > 0) zoom(after / before, fromCentre((now.x + other.x) / 2, (now.y + other.y) / 2));
    } else setView((v) => fit({ ...v, x: v.x + now.x - last.x, y: v.y + now.y - last.y }));
  };
  const up = (e: ReactPointerEvent) => { pointers.current.delete(e.pointerId); setMoving(pointers.current.size > 0); };

  return (
    <div className="photo" ref={box} data-zoom={view.k.toFixed(2)} data-moving={moving} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="photo-layer" style={{ width: w, height: h, transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
        <img src={image} alt={alt} draggable={false} />
        {labels.map((l, i) => (
          <button key={l.id} type="button" className="pin" aria-pressed={chosen === l.id} aria-label={l.name} onClick={() => onChoose(l.id)}
            style={{ left: `${(l.at[0] / size[0]) * 100}%`, top: `${(l.at[1] / size[1]) * 100}%`, transform: `translate(-50%, -50%) scale(${1 / view.k})` }}>
            <i>{i + 1}</i>
          </button>
        ))}
      </div>
      {part && base > 0 && (
        <Lens area={area} name={part.name} photo={{ image, size, at: part.at }} scale={closeUp} onClose={() => onChoose(null)}
          spot={{ x: area.w / 2 + view.x + (part.at[0] * base - w / 2) * view.k, y: area.h / 2 + view.y + (part.at[1] * base - h / 2) * view.k }}
          ring={Math.max(18, (lensSize(area.w, area.h) / 2) * (shownAt / closeUp))} avoid={scale ? ['br', 'bl'] : ['br']} />
      )}
      {scale && base > 0 && (
        <div className="scale-bar" data-testid="scale-bar"><i style={{ width: scale.px * base * view.k }} />{scale.text}</div>
      )}
      <div className="zoom-buttons">
        <button type="button" aria-label="Zoom in" onClick={() => zoom(1.4)}>+</button>
        <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.4)}>−</button>
        <button type="button" aria-label="Show the whole picture" onClick={() => setView(fit({ k: contain / base, x: 0, y: 0 }))}>⤢</button>
      </div>
    </div>
  );
}
