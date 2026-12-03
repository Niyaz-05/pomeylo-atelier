import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { GROWTH_NOTE, MERISTEMS, MERISTEM_NOTE } from './content';
import { FRESH, GOALS, WEEKS, grow, met, story, type Garden, type GoalId } from './growth';
import { Plant3D } from './Plant3D';

const SWITCHES = [{ id: 'apical', name: 'Tip' }, { id: 'lateral', name: 'Side' }, { id: 'intercalary', name: 'Node' }] as const;

export function GrowthScreen({ page, webgl }: ScreenProps) {
  const [garden, setGarden] = useState<Garden>(FRESH);
  const [done, setDone] = useState<GoalId[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const g = grow(garden);

  const change = (next: Partial<Garden>) => {
    const to = { ...garden, ...next };
    setGarden(to);
    setChosen(null);
    setDone((d) => [...new Set([...d, ...met(to)])]);
  };

  return (
    <Screen page={page}
      caption={webgl ? GROWTH_NOTE : 'The 3D model needs a newer browser. The numbers beside it still change.'}
      stage={webgl ? <Plant3D garden={garden} chosen={chosen} onChoose={setChosen} /> : <div className="photo"><img className="fallback" src="/img/meristem.webp" alt="Real dividing cells near the tip of an onion root" /></div>}
      parts={[
        {
          name: 'Grow', body: <>
            <p className="small switch-title">Growing tissues at work (tap to switch):</p>
            <div className="switches" role="group" aria-label="Growing tissues at work">
              {SWITCHES.map((s) => <button key={s.id} type="button" aria-pressed={garden[s.id]} onClick={() => change({ [s.id]: !garden[s.id] })}>{garden[s.id] ? '✓ ' : ''}{s.name}</button>)}
            </div>
            <label className="slider">
              <span>Weeks</span><output>{garden.weeks}</output>
              <input type="range" min="0" max={WEEKS} step="1" aria-label="Weeks of growth" value={garden.weeks} onChange={(e) => change({ weeks: Number(e.target.value) })} />
            </label>
            <button type="button" aria-pressed={garden.cut} onClick={() => change({ cut: !garden.cut })}>{garden.cut ? '✓ Tip cut off' : 'Cut off the tip'}</button>
            <div className="meter" data-testid="growth" data-taller={g.taller} data-thicker={g.thicker} aria-live="polite">
              <p><b>Longer by {g.taller}%</b> · <b>Thicker by {g.thicker}%</b></p>
              <p>{story(garden)}</p>
            </div>
          </>,
        },
        { name: 'Tissues', body: <><LabelList labels={MERISTEMS} chosen={chosen} onChoose={setChosen} /><p className="small">{MERISTEM_NOTE}</p></> },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              {GOALS.map((goal, i) => <p key={goal.id}>{i + 1}. {goal.clue}</p>)}
              <ul data-testid="found">{GOALS.map((goal) => <li key={goal.id} data-done={done.includes(goal.id)}>{done.includes(goal.id) ? '✓' : '?'} {goal.name}</li>)}</ul>
              {done.length === GOALS.length && <p role="status"><b>Both done.</b> Side tissue thickens. Node tissue can lengthen a stem even without its tip.</p>}
            </section>
          ),
        },
      ]} />
  );
}
