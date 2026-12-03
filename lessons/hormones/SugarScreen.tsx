import { useEffect, useRef, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { SUGAR_NOTE, SUGAR_PARTS } from './content';
import { act, GOALS, HIGH, insulin, LOW, REST, step, story, WATCH, watch, zone, type Action, type Pancreas } from './sugar';
import { Vessel3D } from './Vessel3D';

const TICK = 0.1;
const SPAN = 240;
const NAMES = { low: 'Too low', usual: 'Usual', high: 'High' };
const y = (level: number) => 60 - ((level - 40) / 220) * 58;

export function SugarScreen({ page, webgl }: ScreenProps) {
  const [pancreas, setPancreas] = useState<Pancreas>('healthy');
  const [chosen, setChosen] = useState<string | null>(null);
  const [now, setNow] = useState({ s: REST, w: WATCH, t: 0, past: [REST.level] });
  const pending = useRef<Action[]>([]);
  const kind = useRef(pancreas);
  kind.current = pancreas;
  useEffect(() => {
    const timer = window.setInterval(() => {
      const actions = pending.current.splice(0);
      setNow(({ s, w, t, past }) => {
        let before = s, seen = w;
        for (const a of actions) { seen = watch(seen, a, before, before, 0, kind.current); before = act(before, a); }
        const after = step(before, TICK, kind.current);
        return { s: after, w: watch(seen, null, before, after, TICK, kind.current), t: t + TICK, past: [...past, after.level].slice(-SPAN) };
      });
    }, TICK * 1000);
    return () => window.clearInterval(timer);
  }, []);
  const { s, w, t, past } = now;
  const z = zone(s.level), amount = insulin(s, pancreas);
  const choose = (p: Pancreas) => {
    setPancreas(p);
    pending.current = [];
    setNow((n) => ({ s: REST, w: { ...WATCH, done: n.w.done }, t: n.t, past: [REST.level] }));
  };
  return (
    <Screen page={page} caption={SUGAR_NOTE}
      stage={
        <div className="journey sugar" data-testid="sugar" data-zone={z} data-level={Math.round(s.level)} data-insulin={amount.toFixed(2)}>
          {webgl
            ? <Vessel3D time={t} level={s.level} insulin={amount} releasing={amount - s.dose} parts={SUGAR_PARTS} chosen={chosen} onChoose={setChosen} />
            : <div className="photo"><img className="fallback" src="/img/meter.webp" alt="A real blood sugar meter" /></div>}
          <div className="reading" data-zone={z}>
            <b>Blood sugar: {NAMES[z]}</b>
            <svg viewBox="0 0 240 62" preserveAspectRatio="none" role="img" aria-label={`Blood sugar over time. Now: ${NAMES[z]}.`}>
              <rect x="0" y={y(HIGH)} width="240" height={y(LOW) - y(HIGH)} fill="#8fd16a" opacity="0.28" />
              <polyline fill="none" stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" points={past.map((v, i) => `${SPAN - past.length + i},${y(v).toFixed(1)}`).join(' ')} />
            </svg>
          </div>
        </div>
      }
      parts={[
        {
          name: 'Try', body: <>
            <div className="row" role="group" aria-label="Whose pancreas">
              <button type="button" aria-pressed={pancreas === 'healthy'} onClick={() => choose('healthy')}>Healthy</button>
              <button type="button" aria-pressed={pancreas === 'little'} onClick={() => choose('little')}>Little insulin</button>
            </div>
            <div className="row" role="group" aria-label="Do">
              <button type="button" onClick={() => pending.current.push('meal')}>Eat a meal</button>
              <button type="button" onClick={() => pending.current.push('exercise')}>Exercise</button>
              <button type="button" onClick={() => pending.current.push('dose')}>Give insulin</button>
            </div>
            <div className="meter">
              <div><span>Insulin</span><div className="bar insulin"><i style={{ width: `${Math.min(100, amount * 100)}%` }} /></div></div>
              <p aria-live="polite" data-testid="story"><b>{story(s, pancreas)}</b></p>
            </div>
          </>,
        },
        {
          name: 'Goals', body: <section className="mission goals" aria-label="Challenges">
            <h2>Challenges</h2>
            <ul data-testid="found">{GOALS.map(([id, name]) => <li key={id} data-done={w.done.includes(id)}>{w.done.includes(id) ? '✓' : '○'} {name}</li>)}</ul>
            {w.done.length === GOALS.length && <p role="status"><b>All done.</b> Hormone amounts are controlled by feedback.</p>}
          </section>,
        },
        {
          name: 'Loop', body: <ol className="loop">
            <li>Sugar rises after a meal.</li><li>The pancreas releases more insulin.</li><li>Cells take in sugar, so the level falls.</li>
            <li>Then less insulin is released. This is <b>feedback</b>.</li>
            <li>The liver can give sugar back when it is low <em className="beyond">Beyond the book</em></li>
          </ol>,
        },
        { name: 'Parts', body: <LabelList labels={SUGAR_PARTS} chosen={chosen} onChoose={setChosen} /> },
      ]} />
  );
}
