import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, LabelList, Screen, usePhone, useSize } from '../../src/engine/ui/parts';
import { HALF, Nephron3D, PARTS } from './Nephron3D';
import { AMOUNT, explain, goals, inUrine, KINDS, urine, type Amount, type Goal, type Setting, type Substance, type Waste, type Water } from './nephron';

const WATER: [Water, string][] = [['short', 'Short of water'], ['enough', 'Enough water'], ['spare', 'Spare water']];
const WASTE: [Waste, string][] = [['usual', 'Usual salt'], ['extra', 'Extra salt']];
const BAR: Record<Amount, number> = { tiny: 8, small: 20, normal: 36, large: 66, flood: 100 };
const CHALLENGES: [Goal | 'stays', string, string][] = [
  ['save', 'Make as little urine as the body can.', 'Saved water'],
  ['flush', 'Get rid of spare water.', 'Flushed'],
  ['lost', 'Stop all taking back. What is lost?', 'Seen loss'],
  ['stays', 'Which of these never leaves the blood?', 'Stays in'],
];
const CHOICES: Substance[] = ['food', 'urea', 'cell', 'water'];
/** The outline of each kind of dot, as drawn in the model. */
const MARK: Record<Substance, string> = {
  water: 'M9 4a5 5 0 1 1 0 10a5 5 0 1 1 0-10', food: 'M9 1l7 8-7 8-7-8z', salt: 'M3 3h12v12H3z', urea: 'M9 1l8 15H1z',
  cell: 'M9 2a7 7 0 1 1 0 14a7 7 0 1 1 0-14M9 6a3 3 0 1 0 0 6a3 3 0 1 0 0-6', protein: 'M9 1l8 6-3 10H4L1 7z',
};

export function UrineScreen({ page, webgl }: ScreenProps) {
  const [setting, setSetting] = useState<Setting>({ water: 'enough', waste: 'usual', takeBack: true });
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<Substance | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [box, area] = useSize<HTMLDivElement>();
  const phone = usePhone();
  const say = explain(setting), out = urine(setting);
  // The ball the camera must fit: set by the height on a wide picture, by the width on a narrow one.
  const aspect = area.h ? area.w / area.h : 1.5;
  const radius = Math.max(HALF[1], HALF[0] / aspect);
  const set = (change: Partial<Setting>) => setSetting((s) => ({ ...s, ...change }));

  useEffect(() => {
    const now = goals(setting);
    setDone((d) => (now.every((g) => d.includes(g)) ? d : [...new Set([...d, ...now])]));
  }, [setting]);
  const answer = (id: Substance) => {
    if (id === 'cell') { setDone((d) => [...new Set([...d, 'stays'])]); setWrong(null); } else setWrong(id);
  };

  const table = (
    <table className="differences" data-testid="in-urine">
      <thead><tr><th scope="col">Substance</th><th scope="col">Filtered?</th><th scope="col">In urine?</th></tr></thead>
      <tbody>
        {KINDS.map((k) => (
          <tr key={k.id} data-kind={k.id}>
            <td style={{ textAlign: 'start', paddingBlock: 3 }}>{k.short}{k.beyond && ' *'}</td>
            <td style={{ paddingBlock: 3 }}>{k.filtered ? 'Yes' : 'No'}</td>
            <td style={{ paddingBlock: 3 }}><b>{inUrine(k, setting)}</b></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  const numbers = <p className="small">A day’s kidneys filter about 180 L of liquid, yet only 1–2 L leaves as urine.</p>;

  return (
    <Screen page={page} caption="A 3D model, not a photo: one filter unit, much simplified. The dots show which way things go, not real sizes or amounts."
      stage={
        <div className="work">
          <ul className="key" aria-label="What the dots are">
            {KINDS.map((k) => <li key={k.id}><svg viewBox="0 0 18 18" aria-hidden="true"><path d={MARK[k.id]} fill={k.colour} fillRule="evenodd" /></svg>{k.short}{k.beyond && ' *'}</li>)}
          </ul>
          <div ref={box} className="work-view" data-testid="nephron" data-water={setting.water} data-waste={setting.waste} data-back={setting.takeBack} data-amount={out.amount}>
            {webgl ? <Nephron3D setting={setting} playing={playing} chosen={chosen} onChoose={setChosen} radius={radius} />
              : <div className="photo"><img className="fallback" src="/img/filter-unit.webp" alt="A real filter unit of a pig’s kidney" /></div>}
          </div>
          {webgl && <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>}
        </div>
      }
      parts={[
        {
          name: 'Controls', body: <>
            <div className="row" role="radiogroup" aria-label="Water in the body">
              {WATER.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={setting.water === id} onClick={() => set({ water: id })}>{name}</button>)}
            </div>
            <div className="row" role="radiogroup" aria-label="Waste to remove">
              {WASTE.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={setting.waste === id} onClick={() => set({ waste: id })}>{name}</button>)}
            </div>
            <div className="row">
              <button type="button" aria-pressed={setting.takeBack} onClick={() => set({ takeBack: !setting.takeBack })}>Taking back: {setting.takeBack ? 'on' : 'off'}</button>
            </div>
            <div className="meter" aria-live="polite">
              <p><b>{say.head}</b></p>
              <div role="img" aria-label={`${AMOUNT[out.amount]}`} style={{ height: 8, borderRadius: 4, background: '#0b100c' }}>
                <div style={{ height: '100%', borderRadius: 4, width: `${BAR[out.amount]}%`, background: setting.water === 'short' ? '#d99a1e' : setting.water === 'spare' ? '#f5e9a0' : '#ecc94a', transition: 'width 0.4s' }} />
              </div>
              <p>{say.why}</p>
              <p className="small">{out.strength} <Beyond /></p>
            </div>
          </>,
        },
        {
          name: 'Result', body: <>
            {table}
            {!phone && <p className="small">* Beyond the book</p>}
            {numbers}
          </>,
        },
        {
          name: 'Tasks', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              {CHALLENGES.map(([id, text], i) => <p key={id}>{i + 1}. {text}</p>)}
              <div className="row" role="group" aria-label="Answer to challenge 4">
                {CHOICES.map((id) => <button key={id} type="button" data-mark={done.includes('stays') && id === 'cell' ? 'right' : wrong === id ? 'wrong' : ''} onClick={() => answer(id)}>{{ food: 'Glucose', urea: 'Urea', cell: 'Blood cells', water: 'Water' }[id as 'food']}</button>)}
              </div>
              {wrong && !done.includes('stays') && <p role="status">Not that one: it can pass through the filter.</p>}
              <ul data-testid="found">{CHALLENGES.map(([id, , name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === 4 && <p role="status"><b>All done.</b> The kidney filters first, then takes back what the body needs.</p>}
            </section>
          ),
        },
        { name: 'Names', body: <LabelList labels={PARTS} chosen={chosen} onChoose={setChosen} /> },
      ]} />
  );
}
