/** "Differentiate between ..." questions: the two diagrams to draw, then the differences in two columns. */
import { useRef, useState } from 'react';
import { useLesson } from '../context';
import type { Difference, ScreenProps } from '../types';
import { Beyond, Screen, usePhone, type Part } from '../ui/parts';

/** Where the question comes from, in the words a student needs. */
export const asked = (d: Difference) => {
  if (!d.asked?.length) return 'Practice question';
  const years = [...new Set(d.asked.map((a) => a.year))].sort().join(', ');
  const marks = [...new Set(d.asked.map((a) => a.marks).filter(Boolean))];
  return `Board exam ${years}${marks.length === 1 ? ` · ${marks[0]} marks` : ''}`;
};
const title = (d: Difference) => `${d.heads[0]} vs ${d.heads[1]}`;

/** Two columns, one for each thing; the basis of each difference sits above its pair. */
function Points({ d, from = 0, rows, ideas }: { d: Difference; from?: number; rows: Difference['points']; ideas?: boolean }) {
  return (
    <table className="differences">
      <thead>
        <tr>{d.heads.map((h, i) => <th key={h} scope="col" className={i ? 'b' : 'a'}><i />{h}{ideas && <small>{d.idea[i]}</small>}</th>)}</tr>
      </thead>
      {rows.map((p, n) => (
        <tbody key={p.what}>
          <tr><th scope="rowgroup" colSpan={2}><span className="n">{from + n + 1}</span>{p.what}{p.beyond && <Beyond />}</th></tr>
          <tr><td>{p.a}</td><td>{p.b}</td></tr>
        </tbody>
      ))}
    </table>
  );
}

/** The two diagrams a student can draw in the exam. Tapping one shows it large. */
function Versus({ d, bare }: { d: Difference; bare?: boolean }) {
  const big = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(0);
  const side = d.sides?.[shown];
  return (
    <div className="versus" data-pictures={!!d.sides}>
      {d.heads.map((head, i) => (
        <section className={`side ${i ? 'b' : 'a'}`} key={head}>
          {d.sides && (
            <button type="button" className="frame" onClick={() => { setShown(i); big.current?.showModal(); }} aria-label={`Show large: ${d.sides[i]!.name}`}>
              <img src={d.sides[i]!.image} alt={d.sides[i]!.name} width={d.sides[i]!.size[0]} height={d.sides[i]!.size[1]} />
            </button>
          )}
          {!bare && <div className="say"><h3>{head}</h3><p>{d.idea[i]}</p></div>}
        </section>
      ))}
      <span className="vs" aria-hidden="true">vs</span>
      {side && (
        <dialog ref={big} className="big-picture" aria-label={side.name} onClick={(e) => { if (e.target === e.currentTarget) big.current?.close(); }}>
          <div>
            <p><b>{side.name}</b> Practise drawing it: label every part.</p>
            <img src={side.image} alt={side.name} width={side.size[0]} height={side.size[1]} />
            <div className="row" role="radiogroup" aria-label="Which drawing">
              {d.heads.map((h, i) => <button key={h} type="button" role="radio" aria-checked={shown === i} onClick={() => setShown(i)}>{h}</button>)}
            </div>
            <button type="button" className="primary" onClick={() => big.current?.close()}>Close</button>
          </div>
        </dialog>
      )}
    </div>
  );
}

export function DifferencesScreen({ page }: ScreenProps) {
  const all = useLesson().lesson.differences!;
  const [at, setAt] = useState(0);
  const [hide, setHide] = useState(false);
  const phone = usePhone();
  const d = all[at]!;
  const remember = <div className="remember"><b>Easy way to remember</b><p>{d.remember}</p></div>;
  const badge = <p className="asked" data-board={!!d.asked?.length}>{asked(d)}</p>;
  const pictures = !!d.sides && !hide;

  const parts: Part[] = phone
    ? [
        { name: 'Points', body: <Points d={d} rows={d.points.slice(0, 3)} /> },
        ...(d.points.length > 3 ? [{ name: 'More points', body: <Points d={d} from={3} rows={d.points.slice(3)} /> }] : []),
        { name: 'Remember', body: remember },
      ]
    : [{ name: 'Remember', body: remember }];

  return (
    <Screen key={d.id} page={page}
      stage={
        <div className="differ" data-question={d.id} data-pictures={pictures}>
          <div className="differ-head">
            {!phone && badge}
            {!phone && d.sides && (
              <button type="button" className="toggle" aria-pressed={hide} onClick={() => setHide(!hide)}>{hide ? 'Show pictures' : 'Hide pictures'}</button>
            )}
            <h2>{d.ask}</h2>
          </div>
          {phone ? <Versus d={d} /> : (
            <div className="answer">
              {pictures && <Versus d={d} bare />}
              <Points d={d} rows={d.points} ideas />
            </div>
          )}
        </div>
      }
      top={
        phone ? (
          <>
            {all.length > 1 && (
              <div className="row numbers" role="radiogroup" aria-label="Choose a question">
                {all.map((q, i) => <button key={q.id} type="button" role="radio" aria-checked={at === i} aria-label={`Question ${i + 1}: ${title(q)}`} onClick={() => setAt(i)}>{i + 1}</button>)}
              </div>
            )}
            {badge}
          </>
        ) : (
          <div className="questions numbers" role="radiogroup" aria-label="Choose a question">
            {all.map((q, i) => (
              <button key={q.id} type="button" role="radio" aria-checked={at === i} onClick={() => setAt(i)}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="t">{title(q)}</span>
                <span className="k" data-board={!!q.asked?.length}>{q.asked?.length ? 'Board' : 'Practice'}</span>
              </button>
            ))}
          </div>
        )
      }
      parts={parts} />
  );
}
