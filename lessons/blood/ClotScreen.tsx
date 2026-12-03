import { useEffect, useMemo, useState } from 'react';
import { CodeStage, type CodePart } from '../../src/engine/three/CodeStage';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { clotAt, leakWords, reach, STEPS, WEAK, type Goal, type Platelets } from './blood';
import { VesselScene } from './Vessel3D';
import { still } from './VesselScreen';

const SUPPLY: [Platelets, string][] = [['normal', 'Usual platelets'], ['few', 'Very few']];
const NONE: CodePart[] = [];
const GOALS: [Goal, string][] = [['stopped', 'Stop the leak'], ['few', 'Run very few platelets to the end']];
const PREDICT = { q: 'Predict: with very few platelets, the leak will…', options: ['stop faster', 'go on longer', 'never start'], answer: 1 };

export function ClotScreen({ page, webgl }: ScreenProps) {
  const [t, setT] = useState(0);
  const [platelets, setPlatelets] = useState<Platelets>('normal');
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<Goal[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [real, setReal] = useState(false);
  const state = useMemo(() => clotAt(t, platelets), [t, platelets]);
  const [moving] = useState(() => !still());

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setT((v) => Math.min(1, v + 0.01)), 80);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => { setDone((d) => reach(d, t, platelets)); if (t >= 1) setRunning(false); }, [t, platelets]);

  const step = platelets === 'few' && t >= 1 ? WEAK : STEPS[state.step]!;
  return (
    <Screen page={page} caption="A model of a very tiny gap, not a photo. The real process has many more steps."
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <div className="clot-view" data-leak={state.leak.toFixed(2)}>
              <CodeStage studio parts={NONE} anchors={{}} chosen={null} onChoose={() => {}} from={[0.05, 0.55, 1]} radius={2.6} label="A model of a blood vessel with a tiny gap in its wall.">
                {(tools) => <VesselScene tools={tools} playing={moving} pace={0.3} clot={state} />}
              </CodeStage>
            </div>
            <button type="button" className="play" onClick={() => { if (t >= 1) setT(0); setRunning(!running); }}>{running ? '❚❚ Pause' : t >= 1 ? '↺ Again' : '▶ Watch'}</button>
            {real && <figure className="inset"><img src="/img/clot.webp" alt="Real red cells caught in a net of threads" /><figcaption>Real clot, electron microscope</figcaption></figure>}
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/clot.webp" alt="Real red cells caught in a net of threads" /></div>}
      parts={[
        {
          name: 'Steps', body: (
            <div className="meter">
              <p aria-live="polite"><b>{step.name}.</b> {step.text}</p>
              <p data-testid="leak">Leak: <b>{platelets === 'few' && t >= 1 ? 'still leaking' : leakWords(state.leak)}</b></p>
              <div className="bar" aria-hidden="true"><i style={{ width: `${state.leak * 100}%` }} /></div>
              <label className="slide-time">Move time forward
                <input type="range" min="0" max="100" value={Math.round(t * 100)} onChange={(e) => { setRunning(false); setT(Number(e.target.value) / 100); }} />
              </label>
              <div className="row" role="group" aria-label="Platelets">
                {SUPPLY.map(([v, name]) => <button key={v} type="button" aria-pressed={platelets === v} onClick={() => { setPlatelets(v); setT(0); setRunning(false); }}>{name}</button>)}
              </div>
              <button type="button" aria-pressed={real} onClick={() => setReal(!real)}>Real photo of a clot</button>
            </div>
          ),
        },
        {
          name: 'Try', body: (
            <section className="mission" aria-label="Challenge">
              <h2>Challenges</h2>
              <ul data-testid="found">{GOALS.map(([id, name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓ ' : ''}{name}</li>)}</ul>
              <p>{PREDICT.q}</p>
              <div className="choices">
                {PREDICT.options.map((o, i) => <button key={o} type="button" data-mark={picked === i ? (i === PREDICT.answer ? 'right' : 'wrong') : ''} onClick={() => setPicked(i)}>{picked === i ? (i === PREDICT.answer ? '✓ ' : '✗ ') : ''}{o}</button>)}
              </div>
              {picked === PREDICT.answer && <p role="status">Right. Platelets are needed to plug leaks.</p>}
            </section>
          ),
        },
      ]} />
  );
}
