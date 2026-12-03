export interface Spot { x: number; y: number }
export interface Photo { image: string; size: [number, number]; at: [number, number] }
type Corner = 'tl' | 'tr' | 'bl' | 'br';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lensSize = (w: number, h: number) => Math.round(clamp(Math.min(w, h) * 0.5, 110, 320));

/**
 * A part shown large in a circle, joined by a line to the place it comes from, while the whole picture stays
 * in view. The circle takes the free corner furthest from that place.
 */
export function Lens({ area, spot, photo, scale, ring, name, note, avoid = [], onClose }: {
  area: { w: number; h: number };
  /** Where the part is on screen, in the area's own pixels. */
  spot: Spot;
  photo: Photo;
  /** Screen pixels per picture pixel inside the circle. */
  scale: number;
  /** Radius of the ring drawn round the place. */
  ring: number;
  name: string;
  note?: string;
  avoid?: Corner[];
  onClose: () => void;
}) {
  const d = lensSize(area.w, area.h), r = d / 2, edge = 10;
  if (!area.w) return null;
  const centres: Record<Corner, Spot> = {
    tl: { x: edge + r, y: edge + r }, tr: { x: area.w - edge - r, y: edge + r },
    bl: { x: edge + r, y: area.h - edge - r }, br: { x: area.w - edge - r, y: area.h - edge - r },
  };
  const far = (c: Corner) => Math.hypot(centres[c].x - spot.x, centres[c].y - spot.y);
  // Top corners win a near tie, so that the circle does not jump about under the buttons below.
  const corner = (Object.keys(centres) as Corner[]).filter((c) => !avoid.includes(c)).sort((a, b) => far(b) + (b[0] === 't' ? 24 : 0) - far(a) - (a[0] === 't' ? 24 : 0))[0]!;
  const c = centres[corner];
  const dist = Math.hypot(c.x - spot.x, c.y - spot.y) || 1, ux = (c.x - spot.x) / dist, uy = (c.y - spot.y) / dist;
  const top = corner[0] === 't';
  return (
    <>
      <svg className="lead" width={area.w} height={area.h} aria-hidden="true">
        {dist > r + ring && [['#06110a', 6], ['#ffd24a', 2.5]].map(([colour, width]) => (
          <line key={colour} x1={spot.x + ux * ring} y1={spot.y + uy * ring} x2={c.x - ux * r} y2={c.y - uy * r} stroke={colour as string} strokeWidth={width as number} strokeLinecap="round" />
        ))}
        <circle cx={spot.x} cy={spot.y} r={ring} fill="none" stroke="#06110a" strokeWidth="6" />
        <circle cx={spot.x} cy={spot.y} r={ring} fill="none" stroke="#ffd24a" strokeWidth="2.5" />
      </svg>
      <div className="lens" data-corner={corner} style={{ left: c.x - r, top: c.y - r, width: d, height: d }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="glass" role="img" aria-label={`Close-up: ${name}`}>
          <img src={photo.image} alt="" draggable={false} style={{ width: photo.size[0] * scale, left: r - photo.at[0] * scale, top: r - photo.at[1] * scale }} />
        </div>
        <p style={top ? { top: d - 8 } : { bottom: d - 8 }}><strong>{name}</strong>{note && <small>{note}</small>}</p>
        <button type="button" aria-label="Close the close-up" onClick={onClose} style={{ [top ? 'top' : 'bottom']: -8, [corner[1] === 'l' ? 'right' : 'left']: -8 }}>×</button>
      </div>
    </>
  );
}
