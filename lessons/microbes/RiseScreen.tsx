import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, Screen } from '../../src/engine/ui/parts';
import { Dough3D } from './Dough3D';
import { explain, ferment, goals, type Goal, type Warmth } from './fermentation';

const WARMTH: [Warmth, string][] = [['cold', 'Cold'], ['warm', 'Warm'], ['hot', 'Very hot']];
const CHALLENGES: [Goal, string, string][] = [
  ['rise', 'Make the dough rise a lot.', 'Risen'],
  ['control', 'Fair test: warm water, long wait, but no yeast.', 'No yeast'],
  ['hot', 'Find out what very hot water does to yeast.', 'Hot water'],
];

export function RiseScreen({ page, webgl }: ScreenProps) {
  const [yeast, setYeast] = useState(true);
  const [warmth, setWarmth] = useState<Warmth>('warm');
  const [time, setTime] = useState(0);
  const [done, setDone] = useState<Goal[]>([]);
  const { gas, rise } = ferment(yeast, warmth, time);
  const say = explain(yeast, warmth, time);

  useEffect(() => {
    const now = goals(yeast, warmth, time);
    setDone((d) => (now.every((g) => d.includes(g)) ? d : [...new Set([...d, ...now])]));
  }, [yeast, warmth, time]);

  return (
    <Screen page={page} caption="A model, not a photo: it shows the pattern, not real amounts or times. The yellow ring marks the start."
      stage={
        <div data-testid="dough" data-gas={gas.toFixed(2)} data-rise={rise} style={{ position: 'absolute', inset: 0 }}>
          {webgl ? <Dough3D gas={gas} /> : <div className="photo"><img className="fallback" src="/img/dough.webp" alt="Real risen dough in a glass bowl" /></div>}
        </div>
      }
      parts={[
        {
          name: 'Controls', body: <>
            <div className="row" role="radiogroup" aria-label="Yeast">
              {[true, false].map((y) => <button key={String(y)} type="button" role="radio" aria-checked={yeast === y} onClick={() => setYeast(y)}>{y ? 'With yeast' : 'No yeast'}</button>)}
            </div>
            <p className="small">Water mixed in <Beyond /></p>
            <div className="row" role="radiogroup" aria-label="Water mixed in">
              {WARMTH.map(([w, name]) => <button key={w} type="button" role="radio" aria-checked={warmth === w} onClick={() => setWarmth(w)}>{name}</button>)}
            </div>
            <label className="slider">
              <span>Waiting time</span><output>{time < 0.05 ? 'None' : time < 0.45 ? 'Short' : time < 0.9 ? 'Longer' : 'Long'}</output>
              <input type="range" min="0" max="100" aria-label="Waiting time" value={Math.round(time * 100)} onChange={(e) => setTime(Number(e.target.value) / 100)} />
            </label>
            <div className="meter" aria-live="polite">
              <p><b>{say.head}</b></p>
              <p>{say.why}</p>
            </div>
          </>,
        },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              {CHALLENGES.map(([id, text], i) => <p key={id}>{i + 1}. {text}</p>)}
              <ul data-testid="found">{CHALLENGES.map(([id, , name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === 3 && <p role="status"><b>All done.</b> Living yeast gives out carbon dioxide and a little alcohol (fermentation). The gas makes dough rise.</p>}
            </section>
          ),
        },
      ]} />
  );
}
