import { useState } from 'react';
import { Screen, useSize } from '../../../src/engine/ui/parts';
import { along, useClock } from '../../../src/engine/clock';
import type { ScreenProps } from '../../../src/engine/types';
import { AFTER_NOTE, CHLOROPHYLL_NOTE, EQUATION, PATHS, plantNote, STOMA, WILT_ANSWER, WORK_SIZE, WORK_TEXT } from '../content';
import { leafState } from '../photosynthesis';
import { flowStrength, GAS, type Gas } from '../flow';

const SLIDERS = [{ id: 'light', label: 'Sunlight' }, { id: 'co2', label: 'Carbon dioxide' }, { id: 'water', label: 'Water' }] as const;
type SliderId = (typeof SLIDERS)[number]['id'];

export function FoodScreen({ page }: ScreenProps) {
  const [input, setInput] = useState({ light: 0.9, co2: 0.8, water: 0.9 });
  const [found, setFound] = useState<SliderId[]>([]);
  const [answer, setAnswer] = useState(false);
  const { time, playing, setPlaying } = useClock();
  const [box, area] = useSize<HTMLDivElement>();
  const s = leafState(input);
  const night = input.light < 0.02;
  const f = flowStrength(input, s);
  const percent = Math.round(s.rate * 100);
  const open = night ? 0.3 : s.stomata;

  const change = (id: SliderId, value: number) => {
    const next = { ...input, [id]: value };
    setInput(next);
    // The challenge counts a slider when it alone brought food-making to nothing.
    const othersPlentiful = SLIDERS.every((x) => x.id === id || next[x.id] >= 0.5);
    if (othersPlentiful && Math.round(leafState(next).rate * 100) === 0 && !found.includes(id)) setFound([...found, id]);
  };

  // A phone shows the middle of the picture, larger. Words and particles keep a readable size on any screen.
  const narrow = area.w > 0 && area.w < 640;
  const view = narrow ? [400, 0, 1650, WORK_SIZE[1]] : [0, 0, WORK_SIZE[0], WORK_SIZE[1]];
  const scale = area.w ? Math.min(area.w / view[2]!, area.h / view[3]!) : 0.4;
  const text = 15 / scale;
  const radius = Math.max(24, 9 / scale);

  // In the dark the gases go the other way: oxygen in through the stoma, carbon dioxide out.
  const streams: { gas: Gas; path: number[][]; strength: number }[] = [
    ...PATHS.water.map((path) => ({ gas: 'water' as Gas, path, strength: f.water })),
    ...PATHS.sugar.map((path) => ({ gas: 'sugar' as Gas, path, strength: f.sugar })),
    ...PATHS.co2.map((path) => ({ gas: (night ? 'o2' : 'co2') as Gas, path, strength: night ? 0.3 : f.co2 })),
    ...PATHS.o2.map((path) => ({ gas: (night ? 'co2' : 'o2') as Gas, path, strength: night ? 0.3 : f.o2 })),
  ];
  const tag = (id: string, x: number, y: number, anchor: 'start' | 'middle' | 'end', words: string) => (
    <text data-tag={id} x={x} y={y} textAnchor={anchor} fontSize={text} fontWeight="700" fill="#fff" stroke="#07110a" strokeWidth={text / 3.5} strokeLinejoin="round" paintOrder="stroke">{words}</text>
  );
  const gasIn = night ? 'O₂ in' : 'CO₂ in';
  const gasOut = night ? 'CO₂ out' : 'O₂ out';

  return (
    <Screen page={page} caption={<>{plantNote('Lilac leaf slice')} The particles and stoma ring are drawn by us.</>} stage={
      <div className="work">
        <div className="work-view" ref={box}>
        <svg viewBox={view.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label="A leaf slice with water, gases and sugar moving through it">
          <image href="/img/slice-close.webp" width={WORK_SIZE[0]} height={WORK_SIZE[1]} />
          <rect data-testid="shade" width={WORK_SIZE[0]} height={WORK_SIZE[1]} fill="#040a1e" opacity={0.62 * (1 - input.light)} />
          {Array.from({ length: Math.round(f.light * 9) }, (_, i) => {
            const x = 700 + ((i * 397) % 1600), y = ((time * 0.55 + i * 0.37) % 1) * 560 - 80;
            return <line key={i} data-flow="light" x1={x} y1={y} x2={x - 36} y2={y + 130} stroke={GAS.light.colour} strokeWidth="15" strokeLinecap="round" opacity="0.8" />;
          })}
          {streams.map((st, j) => st.strength < 0.02 ? null : Array.from({ length: Math.max(1, Math.round(st.strength * 5)) }, (_, i) => {
            const n = Math.max(1, Math.round(st.strength * 5));
            const [x, y] = along(st.path, time * (0.09 + 0.1 * st.strength) + i / n + j * 0.137);
            return <path key={`${j}-${i}`} data-flow={st.gas} d={GAS[st.gas].shape} transform={`translate(${x} ${y}) scale(${radius})`} fill={GAS[st.gas].colour} fillRule="evenodd" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />;
          }))}
          <g data-testid="stoma" data-open={open.toFixed(2)}>
            <circle cx={STOMA[0]} cy={STOMA[1]} r={34 + open * 55} fill="none" stroke="#fff" strokeWidth="9" strokeDasharray="22 16" />
            {tag('stoma', STOMA[0], WORK_SIZE[1] - text * 0.35, 'middle', open < 0.15 ? 'Stoma closed' : open < 0.7 ? 'Stoma partly open' : 'Stoma open')}
          </g>
          {tag('water', view[0]! + text * 0.4, 330 - radius * 1.6, 'start', 'Water in →')}
          {f.co2 >= 0.02 || night ? tag('in', STOMA[0] + 130, STOMA[1] + 60, 'start', `↖ ${gasIn}`) : null}
          {f.o2 >= 0.02 || night ? tag('out', STOMA[0] - 130, STOMA[1] + 60, 'end', `${gasOut} ↙`) : null}
        </svg>
        </div>
        <ul className="key">{(Object.keys(GAS) as Gas[]).map((g) => <li key={g}><svg viewBox="-1.4 -1.4 2.8 2.8" aria-hidden="true"><path d={GAS[g].shape} fill={GAS[g].colour} fillRule="evenodd" stroke="#fff" strokeWidth="0.15" /></svg>{GAS[g].label}</li>)}</ul>
        <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
      </div>
    } parts={[{ name: 'Controls', body: <>
      {SLIDERS.map((x) => (
        <label key={x.id} className="slider">
          <span>{x.label}</span><output>{Math.round(input[x.id] * 100)}%</output>
          <input type="range" min="0" max="100" aria-label={x.label} value={Math.round(input[x.id] * 100)} onChange={(e) => change(x.id, Number(e.target.value) / 100)} />
        </label>
      ))}
      <div className="meter" data-limit={night ? 'night' : s.limiting}>
        <div><span>Rate of food-making (relative)</span><strong data-testid="rate">{percent}%</strong></div>
        <div className="bar" role="meter" aria-label="Rate of food-making" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><i style={{ width: `${percent}%` }} /></div>
        <p aria-live="polite">{WORK_TEXT[night ? 'night' : s.limiting]}</p>
      </div>
      </> }, { name: 'Challenges', body: (
      <section className="mission" aria-label="Challenges">
        <h2>Challenge 1</h2>
        <p>Make food-making fall to 0% using one slider. Which sliders can do it?</p>
        <ul data-testid="found">{SLIDERS.map((x) => <li key={x.id} data-done={found.includes(x.id)}>{found.includes(x.id) ? '✓' : '?'} {x.label}</li>)}</ul>
        {found.length === SLIDERS.length && <p role="status"><b>All three can.</b> A leaf needs light, carbon dioxide and water.</p>}
        <h2>Challenge 2</h2>
        <p>Why does a wilting plant stop making food?</p>
        <button type="button" aria-expanded={answer} onClick={() => setAnswer(!answer)}>{answer ? 'Hide answer' : 'Think first, then show answer'}</button>
        {answer && <p>{WILT_ANSWER}</p>}
      </section>
      ) }, { name: 'Notes', body: <>
      <p>{CHLOROPHYLL_NOTE} {AFTER_NOTE}</p>
      <p className="equation">{EQUATION}</p>
      </> }]} />
  );
}
