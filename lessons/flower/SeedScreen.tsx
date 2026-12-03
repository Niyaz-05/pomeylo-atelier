import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { image, STEP_PHOTOS, type StepPhoto } from './content';
import { Flower3D } from './Flower3D';
import { explain, goals, life, naming, type Goal, type Source, type Step } from './pollination';
import './flower.css';

const SOURCES: [Source, string][] = [['self', 'This flower'], ['same-plant', 'Same plant'], ['other-plant', 'Other plant'], ['none', 'No pollen']];
const CHALLENGES: [Goal, string, string][] = [
  ['self', 'Self-pollinate the flower. Run time to the end.', 'Self'],
  ['cross', 'Cross-pollinate the flower and make seeds.', 'Cross'],
  ['same', 'Make seeds with pollen from the same plant.', 'Same plant'],
  ['control', 'Fair test: no pollen, wait to the end.', 'No pollen'],
];
/** The real photo that goes with a step. */
const PHOTO: Partial<Record<Step, StepPhoto>> = { travel: 'pollen', pollinated: 'pollen', tube: 'tube', fertilised: 'ovary' };

export function SeedScreen({ page, webgl }: ScreenProps) {
  const [source, setSource] = useState<Source>('self');
  const [time, setTime] = useState(0);
  const [done, setDone] = useState<Goal[]>([]);
  const now = life(source, time);
  const say = explain(source, time);
  const photo = PHOTO[now.step];

  useEffect(() => {
    const met = goals(source, time);
    setDone((d) => (met.every((g) => d.includes(g)) ? d : [...new Set([...d, ...met])]));
  }, [source, time]);

  /** New pollen starts its story from the beginning. */
  const choose = (s: Source) => { setSource(s); setTime(0); };

  return (
    <Screen page={page}
      caption={<>A model; times are not real. Pollen, tubes and joined cells are coloured. One tube per ovule and withering petals: <b className="star">beyond the book</b>.</>}
      stage={
        <div data-testid="flower" data-step={now.step} data-source={source} style={{ position: 'absolute', inset: 0 }}>
          {webgl ? <Flower3D chosen={null} onChoose={() => {}} process={{ source, life: now }} label={`A model flower: ${say.head}.`} />
            : <div className="photo"><img className="fallback" src={image(photo ?? 'cut-flower').image} alt="A real photo for this step" /></div>}
          {webgl && photo && (
            <figure className="real-step">
              <img src={image(photo).image} alt={STEP_PHOTOS[photo]} />
              <figcaption>{STEP_PHOTOS[photo]}</figcaption>
            </figure>
          )}
        </div>
      }
      parts={[
        {
          name: 'Controls', body: <>
            <p className="small from">Pollen from (a plant of the same kind)</p>
            <div className="choices" role="radiogroup" aria-label="Pollen from">
              {SOURCES.map(([s, name]) => <button key={s} type="button" role="radio" aria-checked={source === s} onClick={() => choose(s)}>{name}</button>)}
            </div>
            <label className="slider">
              <span>Time</span><output>{time === 0 ? 'Start' : time >= 1 ? 'End' : `${Math.round(time * 100)}%`}</output>
              <input type="range" min="0" max="100" aria-label="Time" value={Math.round(time * 100)} onChange={(e) => setTime(Number(e.target.value) / 100)} />
            </label>
            <div className="meter" aria-live="polite">
              <p><b>{say.head}</b></p>
              <p>{say.why}</p>
              <p className="called" data-testid="called">{naming(source)}</p>
            </div>
          </>,
        },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              {CHALLENGES.map(([id, text], i) => <p key={id}>{i + 1}. {text}</p>)}
              <ul data-testid="found">{CHALLENGES.map(([id, , name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === CHALLENGES.length && <p role="status"><b>All done.</b> Pollination, pollen tube, fertilisation: then ovules become seeds and the ovary a fruit.</p>}
            </section>
          ),
        },
      ]} />
  );
}
