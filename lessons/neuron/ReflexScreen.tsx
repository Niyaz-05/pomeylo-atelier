import { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { Arm3D } from './Arm3D';
import { TRY_NOTE } from './content';
import { angleAt } from './pose';
import { CUTS, END, GOALS, outcome, PREDICT, reach, say, signal, type Cut, type Goal } from './reflex';

export function ReflexScreen({ page, webgl }: ScreenProps) {
  const [cut, setCut] = useState<Cut>('none');
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [predicted, setPredicted] = useState<number | null>(null);
  const [done, setDone] = useState<Goal[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const at = Math.min(END, Math.max(0, now - start) / 1000);
      setT(at);
      if (at < END) frame = requestAnimationFrame(step);
      else { setRunning(false); setDone((d) => reach(d, cut, predicted)); }
    });
    return () => cancelAnimationFrame(frame);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = useMemo(() => signal(t, cut), [t, cut]);
  const shown = useMemo(() => ({ signal: s, cut }), [s, cut]);
  const finished = t >= END;
  const o = outcome(cut);
  const block = (c: Cut) => { setCut(c); setT(0); setRunning(false); };

  return (
    <Screen page={page} caption={TRY_NOTE}
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <Arm3D angle={angleAt(s.pull)} running={shown} chosen={null} onChoose={() => {}} numbered={false} from={[0.95, 0.08, 0.4]} />
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/cells.webp" alt="A real nerve cell in a spinal cord smear" /></div>}
      top={
        <>
          <button type="button" className="go" disabled={running} onClick={() => { setT(0); setRunning(true); }}>{finished ? 'Touch the flame again' : 'Touch the flame'}</button>
          <div className="meter" aria-live="polite" data-testid="reflex" data-done={finished} data-pulled={s.pull >= 1} data-felt={s.felt}>
            <p>{say(t, cut)}</p>
          </div>
        </>
      }
      parts={[
        {
          name: 'Block', body: (
            <section aria-label="Block one place">
              <p className="small">Block one place:</p>
              <div role="radiogroup" aria-label="What is blocked" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {CUTS.map((c) => <button key={c.id} type="button" role="radio" aria-checked={cut === c.id} onClick={() => block(c.id)} style={{ fontSize: '0.875rem', lineHeight: 1.2 }}>{c.name}</button>)}
              </div>
              <p className="small">Blue: to the cord. Orange: to the muscle. Purple: to the brain.</p>
            </section>
          ),
        },
        {
          name: 'Guess', body: (
            <section className="mission" aria-label="Guess first">
              <h2>Guess first</h2>
              <p>{PREDICT.question}</p>
              <div className="options">
                {PREDICT.options.map((option, i) => {
                  // Right or wrong is shown only after the model has been run with nothing blocked.
                  const known = done.includes('order') && predicted === i;
                  return <button key={option} type="button" aria-pressed={predicted === i && !known} data-mark={known ? (i === PREDICT.answer ? 'right' : 'wrong') : ''} aria-disabled={done.includes('order') || running} onClick={() => { if (!done.includes('order') && !running) setPredicted(i); }}>{known ? (i === PREDICT.answer ? '✓ ' : '✗ ') : ''}{option}</button>;
                })}
              </div>
            </section>
          ),
        },
        {
          name: 'Goals', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <ul data-testid="found">
                {GOALS.map((g) => <li key={g.id} data-done={done.includes(g.id)}>{done.includes(g.id) ? '✓' : '?'} {g.text}</li>)}
              </ul>
              {finished && <p className="small" role="status">This run: arm {o.pulls ? 'pulled away' : 'did not move'}, {o.feels ? 'felt' : 'not felt'}.</p>}
            </section>
          ),
        },
      ]} />
  );
}
