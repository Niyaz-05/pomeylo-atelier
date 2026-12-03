import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen, usePhone } from '../../src/engine/ui/parts';
import { PREGNANCY } from './content';
import { explain, goal, journey, type Goal, type Step } from './journey';
import { JourneyStage } from './JourneyStage';
import './reproductive.css';

const CHALLENGES: [Goal, string, string][] = [
  ['meet', 'Stop at the moment of fertilisation. Where is the egg?', 'Meeting'],
  ['settle', 'Follow a fertilised egg until it grows in the uterus.', 'Settled'],
  ['shed', 'No fertilisation: run time to the end.', 'Shed'],
];
/** The real photo that goes with a step, and its words. */
const PHOTO: Partial<Record<Step, [string, string]>> = {
  released: ['ovary', 'Egg in an ovary'], tube: ['tube', 'Fallopian tube'], fertilised: ['sperm', 'Sperm cells'],
  unfertilised: ['egg', 'Egg cell'], implanted: ['lining', 'Uterus lining'], growing: ['lining', 'Uterus lining'], shed: ['lining', 'Uterus lining'],
};

export function JourneyScreen({ page, webgl }: ScreenProps) {
  const [fertilised, setFertilised] = useState(true);
  const [time, setTime] = useState(0);
  const [done, setDone] = useState<Goal[]>([]);
  const phone = usePhone();
  const now = journey(fertilised, time);
  const say = explain(fertilised, time);
  const photo = PHOTO[now.step];

  useEffect(() => {
    const met = goal(fertilised, time);
    if (met) setDone((d) => (d.includes(met) ? d : [...d, met]));
  }, [fertilised, time]);

  /** A new choice starts the story from the beginning. */
  const choose = (f: boolean) => { setFertilised(f); setTime(0); };
  const facts = <>{PREGNANCY.map((p) => <p key={p}>{p}</p>)}</>;

  return (
    <Screen page={page}
      caption="A model, not to scale: the egg and sperm are drawn very much bigger, and times are not real."
      stage={
        <div data-testid="journey" data-step={now.step} style={{ position: 'absolute', inset: 0 }}>
          {webgl ? <JourneyStage fertilised={fertilised} time={time} />
            : <div className="photo"><img className="fallback" src={`/img/${photo?.[0] ?? 'egg'}.webp`} alt="A real photo for this step" /></div>}
          {webgl && photo && (
            <figure className="real-step">
              <img src={`/img/${photo[0]}.webp`} alt={photo[1]} />
              <figcaption>Real: {photo[1]}</figcaption>
            </figure>
          )}
        </div>
      }
      parts={[
        {
          name: 'Controls', body: <>
            <div className="row" role="radiogroup" aria-label="Does a sperm join the egg?">
              <button type="button" role="radio" aria-checked={fertilised} onClick={() => choose(true)}>Fertilised</button>
              <button type="button" role="radio" aria-checked={!fertilised} onClick={() => choose(false)}>Not fertilised</button>
            </div>
            <label className="slider">
              <span>Time</span><output>{time === 0 ? 'Start' : time >= 1 ? 'End' : `${Math.round(time * 100)}%`}</output>
              <input type="range" min="0" max="100" aria-label="Time" value={Math.round(time * 100)} onChange={(e) => setTime(Number(e.target.value) / 100)} />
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
              {done.length === CHALLENGES.length && <p role="status"><b>All done.</b> The egg meets a sperm in the tube, or the lining is shed.</p>}
            </section>
          ),
        },
        { name: 'Pregnancy', body: phone ? facts : <details><summary>Pregnancy</summary>{facts}</details> },
      ]} />
  );
}
