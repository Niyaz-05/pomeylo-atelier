import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, Screen } from '../../src/engine/ui/parts';
import { explain, EYES, focus, goals, type Distance, type Glasses, type Goal, type Kind, type Light, type Setting } from './seeing';
import { SeeStage } from './SeeStage';

const KINDS = Object.keys(EYES) as Kind[];
const GLASS: [Glasses, string][] = [['none', 'No glasses'], ['concave', 'Concave'], ['convex', 'Convex']];
const DIST: [Distance, string][] = [['far', 'Far away'], ['middle', '50 cm'], ['near', '25 cm']];
const LIGHT: [Light, string][] = [['dim', 'Dim light'], ['room', 'Room light'], ['bright', 'Bright light']];
const ABOUT: Record<Kind, string> = {
  normal: 'A usual eye sees clearly from about 25 cm (near point) to very far (far point at infinity).',
  nearsight: 'Near-sight (myopia): near things are clear, but far things focus in front of the retina.',
  farsight: 'Far-sight (hypermetropia): near things would focus behind the retina.',
  older: 'With age the eye loses its near focus (presbyopia). Some people need bifocal lenses.',
};
const CHALLENGES: [Goal, string][] = [
  ['near', 'Make a usual eye see clearly at 25 cm.'],
  ['myopia', 'Help a near-sighted eye see far away.'],
  ['hypermetropia', 'Help a far-sighted eye see at 25 cm.'],
  ['pupil', 'Make the pupil as small as it goes.'],
];

export function SeeScreen({ page, webgl }: ScreenProps) {
  const [setting, setSetting] = useState<Setting>({ kind: 'normal', glasses: 'none', distance: 'far', light: 'room' });
  const [done, setDone] = useState<Goal[]>([]);
  const [front, setFront] = useState(false);
  const f = focus(setting), say = explain(setting);
  const set = (change: Partial<Setting>) => setSetting((s) => ({ ...s, ...change }));

  useEffect(() => {
    const now = goals(setting);
    setDone((d) => (now.every((g) => d.includes(g)) ? d : [...new Set([...d, ...now])]));
  }, [setting]);

  const choice = <T extends string>(label: string, list: [T, string][], value: T, on: (v: T) => void) => (
    <div className="row" role="radiogroup" aria-label={label}>
      {list.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => on(id)}>{name}</button>)}
    </div>
  );

  return (
    <Screen page={page}
      caption={front ? 'The model eye from the front. The iris opens and closes, drawn larger than life.'
        : 'A model, not an eye test. Lines: light from the top (yellow) and bottom (blue) of a thing. Changes are exaggerated.'}
      stage={
        <div className="work">
          <div className="work-view" data-testid="focus" data-where={f.where} data-lens={f.lens} data-pupil={f.pupil} style={{ position: 'relative' }}>
            {webgl ? <SeeStage setting={setting} front={front} /> : <div className="photo"><img className="fallback" src="/img/iris.webp" alt="A real iris and pupil" /></div>}
            <div role="img" aria-label={f.where === 'on' ? 'The picture on the retina is sharp and upside down' : 'The picture on the retina is blurred and upside down'}
              style={{ position: 'absolute', right: 8, top: 8, width: 96, textAlign: 'center', background: '#0b100c', border: '1px solid #ffffff40', borderRadius: 10, padding: 4, fontSize: 14, pointerEvents: 'none' }}>
              <div style={{ overflow: 'hidden', height: 52, background: '#e98a55', borderRadius: 6, color: '#2a0d06', font: '700 40px/52px Georgia, serif' }}>
                <span style={{ display: 'inline-block', transform: 'rotate(180deg)', filter: `blur(${(f.blur * 2.2).toFixed(1)}px)` }}>F</span>
              </div>
              On retina
            </div>
          </div>
          {webgl && <button type="button" className="play" onClick={() => setFront(!front)}>{front ? 'See from the side' : 'See the pupil'}</button>}
        </div>
      }
      parts={[
        {
          name: 'Eye', body: <>
            {choice('Kind of eye', KINDS.map((k) => [k, EYES[k].name] as [Kind, string]), setting.kind, (kind) => set({ kind }))}
            {choice('Glasses', GLASS, setting.glasses, (glasses) => set({ glasses }))}
          </>,
        },
        {
          name: 'Look', body: <>
            {choice('Distance of the thing', DIST, setting.distance, (distance) => set({ distance }))}
            {choice('Light', LIGHT, setting.light, (light) => set({ light }))}
          </>,
        },
        {
          name: 'Result', body: (
            <div className="meter" aria-live="polite">
              <p><b>{say.head}</b></p>
              <p>{say.lens}</p>
              <p className="small">{ABOUT[setting.kind]}</p>
              <p className="small">{setting.light === 'bright' ? 'Bright light: the iris makes the pupil small.' : setting.light === 'dim' ? 'Dim light: the pupil opens wide.' : 'Room light: the pupil is in between.'}
                {setting.light === 'bright' && f.where !== 'on' && <> A small pupil also makes the blur a little less. <Beyond /></>}</p>
            </div>
          ),
        },
        {
          name: 'Tasks', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <ul data-testid="found">{CHALLENGES.map(([id, text]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {text}</li>)}</ul>
              {done.length === 4 && <p role="status"><b>All done.</b> Cornea and lens focus, glasses help, and the iris controls the light.</p>}
            </section>
          ),
        },
      ]} />
  );
}
