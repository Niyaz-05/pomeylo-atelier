import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { BodyStage, type Look } from './BodyStage';
import { follow, PACE, ROUTE, STAGES } from './pump';

/** A fixed, mixed order for the buttons of the challenge. */
const CHOICES = ['left-atrium', 'right-atrium', 'body', 'right-ventricle', 'lungs', 'left-ventricle'];

export function PumpScreen({ page, webgl }: ScreenProps) {
  const [pace, setPace] = useState(0);
  const [look, setLook] = useState<Look>('whole');
  const [step, setStep] = useState<number | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [circle, setCircle] = useState(true);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const speed = PACE[pace]!;
  const now = step === null ? null : STAGES[step]!;
  const tap = (id: string) => { const next = follow(done, id); setDone(next.done); setWrong(next.right ? null : id); };
  const name = (id: string) => STAGES.find((s) => s.id === id)!.name;
  // Stepping moves the view to the place being talked about.
  const goTo = (at: number | null) => { setStep(at); setLook(at !== null && STAGES[at]!.focus === 'heart' ? 'heart' : 'whole'); };

  return (
    <Screen page={page} caption="A see-through model of real human anatomy. Red: oxygen-rich blood. Blue: oxygen-poor. The moving light shows the way it flows."
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <BodyStage look={look} focus={now && now.focus !== 'heart' ? now.focus : null} chamber={now?.focus === 'heart' ? now.id : null}
              beats={speed.beats} playing={playing} circle={circle} onCloseCircle={() => setCircle(false)} />
          </div>
          <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/vessels.webp" alt="Real small blood vessels" /></div>}
      parts={[
        {
          name: 'Controls', body: <>
            <div className="row" role="radiogroup" aria-label="What to look at">
              {(['whole', 'heart'] as const).map((v) => <button key={v} type="button" role="radio" aria-checked={look === v} onClick={() => { setStep(null); setLook(v); }}>{v === 'whole' ? 'Whole body' : 'Heart close up'}</button>)}
            </div>
            <div className="row" role="group" aria-label="What the body is doing">
              {PACE.map((p, i) => <button key={p.id} type="button" aria-pressed={pace === i} onClick={() => setPace(i)}>{p.name}</button>)}
            </div>
            {!now && <div className="meter" data-pace={speed.id}><p aria-live="polite">{speed.text}</p></div>}
            {now && <div className="note" role="status"><strong>{step! + 1}. {now.name}</strong><p>{now.text}</p></div>}
            <div className="row">
              <button type="button" className="primary" onClick={() => goTo(step === null ? 0 : (step + 1) % STAGES.length)}>{step === null ? 'Go round step by step' : 'Next step'}</button>
              {now && <button type="button" onClick={() => goTo(null)}>Stop</button>}
            </div>
          </>,
        },
        {
          name: 'Challenge', body: (
            <section className="mission" aria-label="Challenge">
              <h2>Challenge: follow one drop</h2>
              <p>Blood has just left the body’s tissues. Tap the places it visits, in order.</p>
              <div className="choices">
                {CHOICES.map((id) => <button key={id} type="button" disabled={done.includes(id)} data-mark={done.includes(id) ? 'right' : wrong === id ? 'wrong' : ''} onClick={() => tap(id)}>{done.includes(id) ? `${done.indexOf(id) + 1}. ` : ''}{name(id)}</button>)}
              </div>
              <p role="status">{done.length === ROUTE.length ? 'Right! That is double circulation: through the heart twice in one round.' : wrong ? `Not yet. Think what comes after ${done.length ? name(done.at(-1)!) : 'the body'}.` : ''}</p>
              {done.length > 0 && <button type="button" onClick={() => { setDone([]); setWrong(null); }}>Start again</button>}
            </section>
          ),
        },
      ]} />
  );
}
