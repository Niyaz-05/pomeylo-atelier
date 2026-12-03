import { useEffect, useRef, useState } from 'react';
import { useClock } from '../../src/engine/clock';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { WATER_NOTE } from './content';
import { Water3D } from './Root3D';
import { CHALLENGES, START, flow, met, rateWord, soilWord, story, type Settings } from './water';

const Force = ({ name, value }: { name: string; value: number }) => (
  <div className="force"><span>{name}</span><div className="bar" aria-hidden="true"><i style={{ width: `${Math.round(value * 100)}%` }} /></div></div>
);

export function WaterScreen({ page, webgl }: ScreenProps) {
  const [settings, setSettings] = useState<Settings>(START);
  const [done, setDone] = useState<string[]>([]);
  const { time, playing, setPlaying } = useClock();
  const f = flow(settings);
  // The drops move on by the speed of each moment, so changing a control never makes them jump.
  const travelled = useRef({ time: 0, far: 0 });
  travelled.current = { time, far: travelled.current.far + (time - travelled.current.time) * (0.35 + f.total * 0.9) };
  const set = (change: Partial<Settings>) => setSettings((s) => ({ ...s, ...change }));

  useEffect(() => {
    const now = met(settings);
    setDone((d) => (now.some((id) => !d.includes(id)) ? [...d, ...now.filter((id) => !d.includes(id))] : d));
  }, [settings]);

  return (
    <Screen page={page} caption={webgl ? WATER_NOTE : 'The moving model needs a newer browser. The controls and words still work.'}
      stage={
        <div className="water-stage" data-day={settings.day} data-testid="stage">
          {webgl ? <Water3D settings={settings} flow={f} travelled={travelled.current.far} /> : <img className="fallback" src="/img/hairs.webp" alt="A real young root with root hairs in soil" />}
          <p className="sky">{settings.day ? '☀ Day' : '☾ Night'} · ↑ to stem and leaves</p>
          <ul className="legend" aria-label="Key"><li><i className="drop" />Water</li><li><i className="grain" />Minerals</li></ul>
          <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
        </div>
      }
      parts={[
        {
          name: 'Controls', body: <>
            <label className="slider">
              <span>Soil water</span><output>{soilWord(settings.soil)}</output>
              <input type="range" min="0" max="100" aria-label="Soil water" value={Math.round(settings.soil * 100)} onChange={(e) => set({ soil: Number(e.target.value) / 100 })} />
            </label>
            <div className="row" role="radiogroup" aria-label="Time of day">
              {[['Day', true], ['Night', false]].map(([name, day]) => <button key={String(name)} type="button" role="radio" aria-checked={settings.day === day} onClick={() => set({ day: day as boolean })}>{name}</button>)}
            </div>
            <div className="row">
              <button type="button" aria-pressed={settings.minerals} onClick={() => set({ minerals: !settings.minerals })}>Roots take in minerals: {settings.minerals ? 'on' : 'off'}</button>
            </div>
            <div className="meter" data-testid="flow" data-main={f.main} data-total={f.total.toFixed(2)} aria-live="polite">
              <div><span>Water going up</span><strong>{rateWord(f.total)}</strong></div>
              <Force name="Leaves pull" value={f.pull} />
              <Force name="Roots push" value={f.push} />
              <p>{story(settings)}</p>
            </div>
          </>,
        },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              {CHALLENGES.map((c, i) => <p key={c.id}>{i + 1}. {c.task}</p>)}
              <ul data-testid="found">{CHALLENGES.map((c) => <li key={c.id} data-done={done.includes(c.id)}>{done.includes(c.id) ? '✓' : '?'} {c.name}</li>)}</ul>
              {done.length === CHALLENGES.length && <p role="status"><b>All done.</b> By day the leaves do most of the pulling. Root pressure matters more at night.</p>}
            </section>
          ),
        },
      ]} />
  );
}
