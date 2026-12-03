/**
 * The three step-by-step pages: a 3D model that moves from step to step, a real photo beside it where
 * one belongs to the step, and challenges.
 */
import { useEffect, useRef, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { CodeStage } from '../../src/engine/three/CodeStage';
import { Beyond, LabelList, Screen, type Part } from '../../src/engine/ui/parts';
import { CHALLENGES, MODEL_NOTE, STEPS, ZYGOTE_NOTE, type Step } from './content';
import { counts, type Kind } from './division';
import './division.css';
import { Binary, Meiosis, Mitosis, Multiple } from './Models';

const MODELS = { mitosis: Mitosis, meiosis: Meiosis, binary: Binary, multiple: Multiple };
const ALT: Record<Kind, string> = {
  mitosis: 'A model of a plant cell dividing into two.', meiosis: 'A model of a cell dividing into four.',
  binary: 'A model of an Amoeba dividing into two.', multiple: 'A model of Plasmodium dividing into many cells.',
};

/** A number that moves smoothly to the step chosen; it jumps there for people who prefer less motion. */
function useGlide(to: number) {
  const [at, setAt] = useState(to);
  const now = useRef(to);
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = now.current, began = performance.now();
    // About a second for one step; a long jump is not much slower.
    const time = still ? 0 : Math.min(1800, 1000 * Math.abs(to - from) ** 0.5);
    let raf = 0;
    const tick = (clock: number) => {
      const k = time ? Math.min(1, Math.max(0, (clock - began) / time)) : 1;
      now.current = from + (to - from) * k;
      setAt(now.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return at;
}

function Stage({ kind, step, at, webgl, chosen, onChoose }: { kind: Kind; step: Step; at: number; webgl: boolean; chosen: string | null; onChoose: (id: string | null) => void }) {
  const Model = MODELS[kind];
  const index = STEPS[kind].indexOf(step);
  return (
    <div className="division" data-photo={step.photo ? 'yes' : 'no'} data-lens={webgl && step.parts.some((p) => p.id === chosen && p.real)}>
      <figure className="model" data-testid="model" data-kind={kind} data-step={step.id} data-moving={Math.abs(at - index) > 0.001}>
        {webgl ? (
          <CodeStage studio parts={step.parts} anchors={step.anchors} chosen={chosen} onChoose={onChoose} from={[0.12, 0.2, 1]} radius={2.75} label={`${ALT[kind]} Step: ${step.name}.`}>
            {(t) => <Model t={t} at={at} />}
          </CodeStage>
        ) : <p>The 3D model needs a newer browser. The steps are described beside it.</p>}
      </figure>
      {step.photo && (
        <figure className="proof" data-testid="photo">
          <img key={step.photo.image} src={step.photo.image} alt={`Real photo: ${step.photo.says}`} />
          <figcaption><b>Real photo</b> {step.photo.says}</figcaption>
        </figure>
      )}
    </div>
  );
}

function StepBar({ steps, at, onStep }: { steps: Step[]; at: number; onStep: (at: number) => void }) {
  return (
    <div className="stepper" role="group" aria-label="Steps">
      <button type="button" aria-label="Previous step" disabled={at === 0} onClick={() => onStep(at - 1)}>‹</button>
      <p aria-live="polite"><small>Step {at + 1} of {steps.length}</small><strong data-testid="step-name">{steps[at]!.name}</strong></p>
      <button type="button" className="primary" aria-label={at === steps.length - 1 ? 'Back to the first step' : 'Next step'} onClick={() => onStep((at + 1) % steps.length)}>{at === steps.length - 1 ? '↺' : '›'}</button>
    </div>
  );
}

function About({ step, children }: { step: Step; children?: React.ReactNode }) {
  return (
    <div className="about">
      <p>{step.text}</p>
      {step.term && <p className="term">Called <b>{step.term}</b> <Beyond /></p>}
      {children}
    </div>
  );
}

/** Mitosis and meiosis: the same screen, with their own steps and challenges. */
function Dividing({ page, webgl, kind }: ScreenProps & { kind: 'mitosis' | 'meiosis' }) {
  const steps = STEPS[kind], task = CHALLENGES[kind];
  const [n, setN] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [found, setFound] = useState(false);
  const at = useGlide(n);
  const step = steps[n]!;
  const solved = guess === task.count.answer;
  const count = counts(kind, n);
  const go = (to: number) => { setN(to); setChosen(null); setChecked(null); };
  const parts: Part[] = [
    {
      name: 'This step', body: (
        <About step={step}>
          <p className="tally" data-testid="tally">Cells: <b>{count.cells}</b> · Chromosomes in each: <b>{count.each}</b></p>
          {step.id === 'four' && <p className="small">{ZYGOTE_NOTE} <Beyond /></p>}
        </About>
      ),
    },
    { name: 'Parts', body: <LabelList labels={step.parts} chosen={chosen} onChoose={setChosen} /> },
    {
      name: 'Challenges', body: (
        <section className="mission" aria-label="Challenges">
          {/* One at a time, so that a phone never has to scroll. */}
          <h2>Challenge 1 {solved && '✓'}</h2>
          {!solved && (
            <>
              <p>{task.count.q}</p>
              <div className="numbers" role="group" aria-label="Number of chromosomes">
                {task.count.options.map((o) => <button key={o} type="button" data-mark={guess === o ? 'wrong' : ''} onClick={() => setGuess(o)}>{o}</button>)}
              </div>
            </>
          )}
          {guess !== null && <p role="status" data-testid="count-answer">{solved ? `Right: ${guess}. ${task.count.why}` : 'Not yet. Step through the model and count.'}</p>}
          {solved && (
            <>
              <h2>Challenge 2 {found && '✓'}</h2>
              <p>{task.find.q}</p>
              <button type="button" onClick={() => { const yes = step.id === task.find.step; setChecked(yes); if (yes) setFound(true); }}>Check this step</button>
              {checked !== null && <p role="status" data-testid="find-answer">{checked ? task.find.yes : task.find.no}</p>}
            </>
          )}
        </section>
      ),
    },
  ];
  return (
    <Screen page={page} caption={MODEL_NOTE[kind]}
      stage={<Stage kind={kind} step={step} at={at} webgl={webgl} chosen={chosen} onChoose={setChosen} />}
      top={<StepBar steps={steps} at={n} onStep={go} />}
      parts={parts} />
  );
}

export const MitosisScreen = (props: ScreenProps) => <Dividing {...props} kind="mitosis" />;
export const MeiosisScreen = (props: ScreenProps) => <Dividing {...props} kind="meiosis" />;

export function FissionScreen({ page, webgl }: ScreenProps) {
  const [kind, setKind] = useState<'binary' | 'multiple'>('binary');
  const [n, setN] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const steps = STEPS[kind];
  const step = steps[n]!;
  const at = useGlide(n);
  const go = (to: number) => {
    setN(to); setChosen(null);
    if (to === steps.length - 1) setDone((d) => (d.includes(kind) ? d : [...d, kind]));
  };
  return (
    <Screen page={page} caption={MODEL_NOTE[kind]}
      // A new model starts fresh, so that it does not glide from a step of the other one.
      stage={<Stage key={kind} kind={kind} step={step} at={at} webgl={webgl} chosen={chosen} onChoose={setChosen} />}
      top={
        <>
          <div className="row" role="radiogroup" aria-label="Which kind of fission">
            {(['binary', 'multiple'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setN(0); setChosen(null); }}>{k === 'binary' ? 'Binary: into two' : 'Multiple: into many'}</button>)}
          </div>
          <StepBar steps={steps} at={n} onStep={go} />
        </>
      }
      parts={[
        { name: 'This step', body: <About step={step}>{n === 0 && <p className="small">In living things of one cell, dividing the cell makes new individuals (fission).</p>}</About> },
        { name: 'Parts', body: <LabelList labels={step.parts} chosen={chosen} onChoose={setChosen} /> },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <p>1. Step until one parent has become two.</p>
              <p>2. Step until one parent has become many at once.</p>
              <ul data-testid="found">{([['binary', 'Two'], ['multiple', 'Many']] as const).map(([id, name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === 2 && <p role="status"><b>Both done.</b> Binary fission gives two; multiple fission gives many.</p>}
            </section>
          ),
        },
      ]} />
  );
}
