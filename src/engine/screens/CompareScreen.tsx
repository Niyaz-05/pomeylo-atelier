import { useState } from 'react';
import { Beyond, Screen, useSize } from '../ui/parts';
import { useLesson } from '../context';
import type { CompareView, ScreenProps, Side } from '../types';

/** A whole leaf drawn at the same millimetre scale as its neighbour, with a part of it shown larger. */
function WholeLeaf({ side, longest }: { side: Side; longest: number }) {
  const [box, area] = useSize<HTMLDivElement>();
  const wide = (side.mm! * side.size[0]) / side.size[1];
  const perMm = Math.max(0, Math.min((area.h - 34) / longest, (area.w - 12) / (wide * 1.05)));
  const bar = [50, 20, 10, 5, 2, 1].find((mm) => mm <= longest / 4) ?? 1;
  const c = side.close;
  const d = Math.round(Math.max(0, Math.min(area.w * 0.62, area.h * 0.42, 260)));
  const k = c ? d / c.at[2] : 0;
  return (
    <figure>
      <figcaption>{side.name}</figcaption>
      <div className="whole-area" ref={box}>
        <img className="whole" src={side.image} alt={side.name} style={{ height: side.mm! * perMm }} />
        {c && (
          <div className="close">
            <div style={{ width: d, height: d }}>
              <img src={c.image} alt={`Close-up: ${c.name}`} style={{ width: c.size[0] * k, left: -c.at[0] * k, top: -c.at[1] * k }} />
            </div>
            <span>{c.name}</span>
          </div>
        )}
        <div className="ruler"><i style={{ width: bar * perMm }} />{bar >= 10 ? `${bar / 10} cm` : `${bar} mm`}</div>
      </div>
    </figure>
  );
}

/** A slice cropped to the leaf itself, with its parts named on it. A small screen shows numbers and a list. */
export function Slice({ side }: { side: Side }) {
  const [box, area] = useSize<HTMLDivElement>();
  const [top, bottom] = side.crop ?? [0, side.size[1]];
  const [w] = side.size, h = bottom - top;
  const scale = Math.min(area.w / w, Math.max(0, area.h) / h) || 0;
  const names = area.w >= 620;
  const marks = side.marks ?? [];
  return (
    <figure>
      <figcaption>{side.name}</figcaption>
      <div className="slice-area" ref={box}>
        <div className="slice" style={{ width: w * scale, height: h * scale }}>
          <img src={side.image} alt={side.name} style={{ top: -top * scale }} />
          {marks.map((m, i) => (
            <span key={m.name} className="mark" data-names={names} style={{ left: `${(m.at[0] / w) * 100}%`, top: `${((m.at[1] - top) / h) * 100}%` }}>
              {names ? m.name : i + 1}{names && m.beyond && ' *'}
            </span>
          ))}
        </div>
      </div>
      {!names && marks.length > 0 && <ol className="mark-key">{marks.map((m, i) => <li key={m.name}><b>{i + 1}</b> {m.name}{m.beyond && ' *'}</li>)}</ol>}
    </figure>
  );
}

function Differences({ heads, rows }: { heads: [string, string]; rows: CompareView['rows'] }) {
  return (
    <table className="differences">
      <thead><tr><th scope="col">{heads[0]}</th><th scope="col">{heads[1]}</th></tr></thead>
      {rows.map((r) => (
        <tbody key={r.what}>
          <tr><th scope="rowgroup" colSpan={2}>{r.what}{r.beyond && <Beyond />}</th></tr>
          <tr><td>{r.a}</td><td>{r.b}</td></tr>
        </tbody>
      ))}
    </table>
  );
}

export function CompareScreen({ page }: ScreenProps) {
  const COMPARE = useLesson().lesson.compare!;
  const [at, setAt] = useState(0);
  const view = COMPARE[at]!;
  const book = view.rows.filter((r) => !r.beyond), extra = view.rows.filter((r) => r.beyond);
  const longest = Math.max(view.left.mm ?? 0, view.right.mm ?? 0);
  return (
    <Screen key={view.id} page={page} caption={<>{view.note}{view.id === 'inside' && ' * Beyond the book.'}</>}
      stage={
        <div className="pair" data-view={view.id}>
          {[view.left, view.right].map((side) => side.mm
            ? <WholeLeaf key={side.name} side={side} longest={longest} />
            : <Slice key={side.name} side={side} />)}
        </div>
      }
      top={COMPARE.length > 1 &&
        <div className="row" role="radiogroup" aria-label="What to compare">
          {COMPARE.map((c, i) => <button key={c.id} type="button" role="radio" aria-checked={at === i} onClick={() => setAt(i)}>{c.title}</button>)}
        </div>
      }
      parts={extra.length
        ? [{ name: 'In the book', body: <Differences heads={view.heads} rows={book} /> }, { name: 'Beyond', body: <Differences heads={view.heads} rows={extra} /> }]
        : [{ name: 'Differences', body: <Differences heads={view.heads} rows={book} /> }]} />
  );
}
