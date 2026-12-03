import { useMemo, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, Screen } from '../../src/engine/ui/parts';
import { AIR, CALM, GOALS, met, respond, story, words, type Day, type GoalId } from './heat';
import { SkinStage } from './SkinBlock';

const NONE: [] = [];
const nothing = () => {};

export function HeatScreen({ page, webgl }: ScreenProps) {
  const [day, setDay] = useState<Day>(CALM);
  const [done, setDone] = useState<GoalId[]>([]);
  const [moving, setMoving] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const response = useMemo(() => respond(day), [day]);
  const w = words(response);

  const change = (next: Partial<Day>) => {
    const to = { ...day, ...next };
    setDay(to);
    setDone((d) => [...new Set([...d, ...met(to)])]);
  };

  return (
    <Screen page={page}
      caption={webgl ? 'A model, not a measurement. Vessels and blue sweat drops are drawn extra large.' : 'The 3D model needs a newer browser. The words beside it still change.'}
      stage={webgl ? (
        <div className="work"><div className="work-view">
          <SkinStage parts={NONE} seeThrough heat={response} moving={moving} chosen={null} onChoose={nothing} />
          <button type="button" className="play" aria-pressed={!moving} onClick={() => setMoving(!moving)}>{moving ? 'Pause' : 'Play'}</button>
        </div></div>
      ) : <div className="photo"><img className="fallback" src="/img/sweat.webp" alt="Real sweat glands cut across" /></div>}
      parts={[
        {
          name: 'Change', body: <>
            <label className="slider">
              <span>Air</span><output>{day.air} °C</output>
              <input type="range" min={AIR.min} max={AIR.max} step="1" aria-label="Air temperature in degrees" value={day.air} onChange={(e) => change({ air: Number(e.target.value) })} />
            </label>
            <div className="row" role="group" aria-label="What the person is doing">
              <button type="button" aria-pressed={day.running} onClick={() => change({ running: !day.running })}>{day.running ? '✓ ' : ''}Running</button>
              <button type="button" aria-pressed={day.fright} onClick={() => change({ fright: !day.fright })}>{day.fright ? '✓ ' : ''}Sudden fright</button>
            </div>
            <div className="meter" data-testid="heat" data-blood={w.blood} data-sweat={w.sweat} data-bumps={w.bumps} aria-live="polite">
              <p>Blood to the skin: <b>{w.blood}</b><br />Sweat: <b>{w.sweat}</b> · Goosebumps: <b>{w.bumps}</b></p>
              <p className="story">{story(day)}</p>
            </div>
            <p className="small about-model"><Beyond /> The changes in heat and cold. The book says that fright reduces blood flow to the skin.</p>
          </>,
        },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              {GOALS.map((goal, i) => <p key={goal.id}>{i + 1}. {goal.clue}</p>)}
              <ul data-testid="found">{GOALS.map((goal) => <li key={goal.id} data-done={done.includes(goal.id)}>{done.includes(goal.id) ? '✓' : '?'} {goal.name}</li>)}</ul>
              {done.length === GOALS.length && <p role="status"><b>All done.</b> Skin changes to lose heat or keep it. Fright changes it too.</p>}
            </section>
          ),
        },
      ]} />
  );
}
