import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, LabelList, Screen } from '../../src/engine/ui/parts';
import { CROSSING, GASES } from './breathing';
import { CO2, O2, POOR, RICH, SAC_PARTS, Sacs3D, type Gas, type SacView } from './Sacs3D';

const VIEWS: [SacView, string][] = [['one', 'One sac'], ['many', 'Many sacs']];
const FOLLOW: [Gas, string][] = [['both', 'Both gases'], ['oxygen', 'Oxygen'], ['carbon', 'CO₂']];
const dot = (colour: string, round = true) => <svg viewBox="0 0 10 10" aria-hidden="true">{round ? <circle cx="5" cy="5" r="4.5" fill={colour} /> : <rect y="2.500" width="10" height="5" rx="2" fill={colour} />}</svg>;

export function SacScreen({ page, webgl }: ScreenProps) {
  const [view, setView] = useState<SacView>('one');
  const [gas, setGas] = useState<Gas>('both');
  const [chosen, setChosen] = useState<string | null>(null);
  const [out, setOut] = useState(false);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const solved = CROSSING.every((c) => picked[c.id] === c.right);

  return (
    <Screen page={page} caption="A teaching model, not a photo and not to scale. The wall and the gas dots are drawn large. Blue and red show less and more oxygen."
      stage={webgl ? (
        <div className="work">
          <ul className="key" aria-label="Colours">
            {view === 'one' && <><li>{dot(O2)}Oxygen</li><li>{dot(CO2)}Carbon dioxide</li></>}
            <li>{dot(POOR, false)}Oxygen-poor blood</li><li>{dot(RICH, false)}Oxygen-rich</li>
          </ul>
          <div className="work-view">
            <Sacs3D view={view} gas={gas} playing={playing} chosen={chosen} onChoose={setChosen} />
            {view === 'one' && <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>}
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/alveoli.webp" alt="Real air sacs in a slice of lung" /></div>}
      parts={[
        {
          name: 'Parts', body: <>
            <div className="row" role="radiogroup" aria-label="How to see it">
              {VIEWS.map(([v, name]) => <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => { setView(v); setChosen(null); }}>{name}</button>)}
            </div>
            <LabelList labels={SAC_PARTS[view].map((p) => ({ ...p }))} chosen={chosen} onChoose={setChosen} />
          </>,
        },
        {
          name: 'Swap', body: <>
            <div className="row" role="radiogroup" aria-label="Which gas to show">
              {FOLLOW.map(([g, name]) => <button key={g} type="button" role="radio" aria-checked={gas === g} onClick={() => { setGas(g); setView('one'); setChosen(null); }}>{name}</button>)}
            </div>
            <section className="mission" aria-label="Challenge">
              <h2>Challenge: which way?</h2>
              {CROSSING.map((c) => (
                <div key={c.id} role="group" aria-label={c.q}>
                  <p>{c.q}</p>
                  <div className="choices">
                    {(c.id === 'oxygen' ? [c.wrong, c.right] : [c.right, c.wrong]).map((a) => <button key={a} type="button" data-mark={picked[c.id] === a ? (a === c.right ? 'right' : 'wrong') : ''} onClick={() => setPicked({ ...picked, [c.id]: a })}>{picked[c.id] === a ? (a === c.right ? '✓ ' : '✗ ') : ''}{a}</button>)}
                  </div>
                </div>
              ))}
              {solved && <p role="status"><b>Right.</b> This swap is called gaseous exchange.</p>}
            </section>
          </>,
        },
        {
          name: 'Air test', body: <>
            <div className="row" role="radiogroup" aria-label="Which air">
              {[false, true].map((o) => <button key={String(o)} type="button" role="radio" aria-checked={out === o} onClick={() => setOut(o)}>{o ? 'Breathed out' : 'Breathed in'}</button>)}
            </div>
            <div className="meter" data-testid="air" aria-live="polite">
              {GASES.map((g) => {
                const now = out ? g.out : g.in;
                return (
                  <div key={g.id} style={{ display: 'contents' }}>
                    <p><b>{g.name}: {now.text}</b></p>
                    <div className="bar"><i style={{ width: `${(now.value / g.full) * 100}%` }} /></div>
                  </div>
                );
              })}
              <p>A full bar here means 25% of the air. The rest is mostly other gases.</p>
            </div>
          </>,
        },
        {
          name: 'Energy', body: (
            <div className="meter">
              <p><b>Breathing is not respiration</b></p>
              <p><b>Breathing</b> moves air in and out. It is a physical process.</p>
              <p><b>Respiration</b> is a chemical process in cells that releases energy from glucose. The energy is stored in ATP.</p>
              <p>With oxygen (aerobic), glucose is fully broken down.</p>
              <p>Without oxygen (anaerobic), tired muscles make lactic acid; yeast makes ethanol and carbon dioxide.</p>
              <p><Beyond /> Aerobic respiration gives carbon dioxide and water.</p>
            </div>
          ),
        },
      ]} />
  );
}
