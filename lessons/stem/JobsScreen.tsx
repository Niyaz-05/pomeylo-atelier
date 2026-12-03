import { useEffect, useState } from 'react';
import type { Label, ScreenProps } from '../../src/engine/types';
import { PhotoView } from '../../src/engine/ui/PhotoView';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { BEND_NOTE, POTATO, POTATO_ABOUT, POTATO_NOTE, SIZES, TENDRIL, TENDRIL_ABOUT, TENDRIL_NOTE, bendParts, image } from './content';
import { BEND_TEXT, BEND_WAIT, bend, bendMet, type BendGoal, type Light } from './paths';
import { Shoot3D } from './Shoot3D';

const VIEWS = [{ id: 'bend', name: 'Bend' }, { id: 'climb', name: 'Climb' }, { id: 'grow', name: 'New plants' }] as const;
type View = (typeof VIEWS)[number]['id'];
const LIGHTS: [Light, string][] = [['left', 'Left'], ['above', 'Above'], ['right', 'Right'], ['tipped', 'Pot on side']];
const GOALS: [BendGoal, string][] = [['left', 'Bend left'], ['right', 'Bend right'], ['tipped', 'Turn up']];

const PHOTOS: Record<'climb' | 'grow', { name: 'tendril' | 'potato'; labels: Label[]; note: string; about: string; alt: string }> = {
  climb: { name: 'tendril', labels: TENDRIL, note: TENDRIL_NOTE, about: TENDRIL_ABOUT, alt: 'A real coiled tendril' },
  grow: { name: 'potato', labels: POTATO, note: POTATO_NOTE, about: POTATO_ABOUT, alt: 'A real potato with sprouting buds' },
};

export function JobsScreen({ page, webgl }: ScreenProps) {
  const [view, setView] = useState<View>('bend');
  const [chosen, setChosen] = useState<string | null>(null);
  const [light, setLight] = useState<Light>('left');
  const [time, setTime] = useState(0);
  const [done, setDone] = useState<BendGoal[]>([]);
  const met = bendMet(light, time);
  useEffect(() => { if (met) setDone((d) => (d.includes(met) ? d : [...d, met])); }, [met]);

  const top = (
    <div className="row" role="radiogroup" aria-label="Which job">
      {VIEWS.map((v) => <button key={v.id} type="button" role="radio" aria-checked={view === v.id} onClick={() => { setView(v.id); setChosen(null); }}>{v.name}</button>)}
    </div>
  );

  if (view !== 'bend') {
    const p = PHOTOS[view];
    return (
      <Screen key={view} page={page} top={top} caption={p.note}
        stage={<PhotoView image={image(p.name)} size={SIZES[p.name]} alt={p.alt} labels={p.labels} chosen={chosen} onChoose={setChosen} />}
        parts={[
          { name: 'Parts', body: <LabelList labels={p.labels} chosen={chosen} onChoose={setChosen} /> },
          { name: 'About', body: <p>{p.about}</p> },
        ]} />
    );
  }
  const parts = bendParts(light);
  const b = bend(light, time);
  return (
    <Screen key={view} page={page} top={top}
      caption={webgl ? (light === 'tipped' ? 'A model, not a real plant. The pot lies on its side in the dark.' : BEND_NOTE) : 'The 3D model needs a newer browser. The words beside it still change.'}
      stage={
        <div className="journey" data-testid="bend" data-angle={b.angle.toFixed(2)} data-longer={b.longer ?? 'none'}>
          {webgl ? <Shoot3D light={light} time={time} parts={parts} chosen={chosen} onChoose={setChosen} /> : <div className="photo"><img className="fallback" src="/img/tendril.webp" alt="A real coiled tendril" /></div>}
        </div>
      }
      parts={[
        {
          name: 'Try', body: <>
            <div className="lights" role="group" aria-label="Light from">
              {LIGHTS.map(([id, name]) => <button key={id} type="button" aria-pressed={light === id} onClick={() => { setLight(id); setTime(0); setChosen(null); }}>{name}</button>)}
            </div>
            <label className="slider">
              <span>Time passing</span><output>{time}%</output>
              <input type="range" min="0" max="100" aria-label="Time passing" value={time} onChange={(e) => setTime(Number(e.target.value))} />
            </label>
            <div className="meter" aria-live="polite"><p><b>{time < 15 ? BEND_WAIT : BEND_TEXT[light]}</b></p></div>
            <section className="mission goals" aria-label="Challenges">
              <ul data-testid="found">{GOALS.map(([id, name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === GOALS.length && <p role="status"><b>All done.</b> Shoots bend towards light and usually grow away from gravity.</p>}
            </section>
          </>,
        },
        { name: 'Parts', body: <LabelList labels={parts} chosen={chosen} onChoose={setChosen} /> },
      ]} />
  );
}
