import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { GOALS, OFF, QUESTION, reach, say, step, STRAIGHT, type Goal, type Signals } from './arm';
import { Arm3D } from './Arm3D';
import { ARM_NOTE, ARM_PARTS } from './content';

const BUTTONS = [['biceps', 'biceps'], ['triceps', 'triceps']] as const;

export function BendScreen({ page, webgl }: ScreenProps) {
  const [signals, setSignals] = useState<Signals>(OFF);
  const [angle, setAngle] = useState(STRAIGHT);
  const [done, setDone] = useState<Goal[]>([]);
  const [answer, setAnswer] = useState<number | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);

  const moving = step(angle, signals, 0.1) !== angle;
  useEffect(() => {
    if (!moving) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      setAngle((a) => step(a, signals, dt));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [moving, signals]);
  useEffect(() => setDone((d) => reach(d, angle, signals)), [angle, signals]);

  return (
    <Screen page={page} caption={ARM_NOTE}
      stage={webgl
        ? <div className="work"><div className="work-view"><Arm3D angle={angle} signals={signals} chosen={chosen} onChoose={setChosen} /></div></div>
        : <div className="photo"><img className="fallback" src="/img/flexed-arm.webp" alt="A real bent arm" /></div>}
      top={
        <>
          <div role="group" aria-label="Send a nerve signal to" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {BUTTONS.map(([id, name]) => (
              <button key={id} type="button" className="go" aria-pressed={signals[id]} style={signals[id] ? undefined : { filter: 'saturate(0.25) brightness(0.85)' }}
                onClick={() => setSignals((s) => ({ ...s, [id]: !s[id] }))}>
                {signals[id] ? 'Stop' : 'Signal'} {name}
              </button>
            ))}
          </div>
          <div className="meter" aria-live="polite" data-testid="arm" data-angle={Math.round(angle)}>
            <p>{say(angle, signals)}</p>
          </div>
        </>
      }
      parts={[
        {
          name: 'Goals', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <ul data-testid="found">
                {GOALS.map((g) => <li key={g.id} data-done={done.includes(g.id)}>{done.includes(g.id) ? '✓' : '?'} {g.text}</li>)}
              </ul>
            </section>
          ),
        },
        {
          name: 'Think', body: (
            <section className="mission" aria-label="Think">
              <h2>{QUESTION.question}</h2>
              <div className="options">
                {QUESTION.options.map((o, i) => (
                  <button key={o} type="button" data-mark={answer === null ? '' : i === QUESTION.answer ? 'right' : i === answer ? 'wrong' : ''} aria-pressed={answer === i} onClick={() => setAnswer(i)}>
                    {answer !== null && i === QUESTION.answer ? '✓ ' : answer === i ? '✗ ' : ''}{o}
                  </button>
                ))}
              </div>
              {answer !== null && <p className="small" role="status">{QUESTION.why}</p>}
            </section>
          ),
        },
        { name: 'Parts', body: <LabelList labels={ARM_PARTS} chosen={chosen} onChoose={setChosen} /> },
      ]} />
  );
}
