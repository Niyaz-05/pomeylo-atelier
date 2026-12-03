import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { DYE_NOTE, DYE_PARTS, TRY_IT } from './content';
import { Dye3D } from './Dye3D';
import { ANSWER, dye, redAt, type Guess } from './paths';

const GUESSES: [Guess, string][] = [['xylem', 'Water tubes'], ['phloem', 'Food tubes'], ['all', 'All of it']];
const GOALS = [['leaves', 'Red leaf veins'], ['red', 'Slice with red dots'], ['clear', 'Slice still pale']] as const;

export function DyeScreen({ page, webgl }: ScreenProps) {
  const [time, setTime] = useState(0);
  const [cut, setCut] = useState(0.6);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const s = dye(time), red = redAt(time, cut);

  useEffect(() => {
    const met = [s.leaves > 0.9 && 'leaves', red && 'red', time > 0 && !red && 'clear'].filter(Boolean) as string[];
    setDone((d) => (met.every((id) => d.includes(id)) ? d : [...new Set([...d, ...met])]));
  }, [s.leaves, red, time]);

  const story = time === 0 ? 'The twig has just been put in. Move the time slider.'
    : s.rise < 1 ? 'The red colour is climbing the xylem.'
      : s.leaves < 1 ? 'The colour has reached the top and is spreading into the leaf veins.'
        : 'The xylem and leaf veins are red. The phloem is not.';

  return (
    <Screen page={page}
      caption={webgl ? DYE_NOTE : 'The 3D model needs a newer browser. The words beside it still change.'}
      stage={
        <div className="journey" data-testid="dye" data-rise={s.rise.toFixed(2)} data-leaves={s.leaves.toFixed(2)} data-red={red}>
          {webgl ? <Dye3D time={time} cut={cut} chosen={chosen} onChoose={setChosen} /> : <div className="photo"><img className="fallback" src="/img/celery.webp" alt="Real water tubes from celery, stained on a slide" /></div>}
          <p className="badge">Slice: <b>{red ? 'red dots' : 'no red yet'}</b></p>
        </div>
      }
      parts={[
        {
          name: 'Test', body: <>
            <label className="slider">
              <span>Time in red water</span><output>{time}%</output>
              <input type="range" min="0" max="100" aria-label="Time in red water" value={time} onChange={(e) => setTime(Number(e.target.value))} />
            </label>
            <label className="slider">
              <span>Cut height</span><output>{cut < 0.52 ? 'Low' : cut > 0.72 ? 'High' : 'Mid'}</output>
              <input type="range" min="38" max="92" aria-label="Cut height" value={Math.round(cut * 100)} onChange={(e) => setCut(Number(e.target.value) / 100)} />
            </label>
            <div className="meter" aria-live="polite"><p><b>{story}</b></p></div>
          </>,
        },
        {
          name: 'Guess', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Guess first: what turns red?</h2>
              <div className="guesses" role="group" aria-label="Your guess">
                {GUESSES.map(([id, name]) => <button key={id} type="button" aria-pressed={guess === id} onClick={() => setGuess(id)}>{name}</button>)}
              </div>
              <p role="status">{!guess ? 'Pick one, then run the test.' : s.leaves < 1 ? 'Now run the time to the end and check.' : guess === ANSWER ? 'Your guess was right: the xylem carries the water up.' : 'Not this time. Only the xylem, the water tubes, turned red.'}</p>
              <p>Then find all three:</p>
              <ul data-testid="found">{GOALS.map(([id, name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
            </section>
          ),
        },
        { name: 'Parts', body: <><LabelList labels={DYE_PARTS} chosen={chosen} onChoose={setChosen} /><p className="small try">{TRY_IT}</p></> },
      ]} />
  );
}
