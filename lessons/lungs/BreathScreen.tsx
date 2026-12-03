import { useCallback, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { airInLungs, PACES, PREDICT, reach, SAY, type Goal, type Pace } from './breathing';
import { ChestStage, type Breath, type Side } from './ChestStage';

const MODES: [Pace | 'hand', string][] = [['rest', PACES.rest.name], ['run', PACES.run.name], ['hand', 'By hand']];
const corner = { left: 'auto', right: 10 } as const;

export function BreathScreen({ page, webgl }: ScreenProps) {
  const [pace, setPace] = useState<Pace | 'hand'>('rest');
  const [hand, setHand] = useState(0.2);
  const [view, setView] = useState<Side>('front');
  const [xray, setXray] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [breath, setBreath] = useState<Breath>({ level: 0.2, direction: 'still' });
  const [done, setDone] = useState<Goal[]>([]);
  const [predicted, setPredicted] = useState<number | null>(null);
  const say = SAY[breath.direction];
  const onBreath = useCallback((b: Breath) => setBreath(b), []);
  const byHand = (v: number) => {
    // Without the 3D view there is nothing to follow the slider, so the words are set here.
    if (!webgl) setBreath({ level: v, direction: v > hand ? 'in' : v < hand ? 'out' : 'still' });
    setPace('hand'); setHand(v); setDone((d) => reach(d, v));
  };

  return (
    <Screen page={page} caption="A model of real anatomy that shows which way things move. The distances are drawn large. Yellow shadow: the diaphragm after breathing out."
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <ChestStage pace={pace} hand={hand} playing={playing} view={view} xray={xray} onCloseXray={() => setXray(false)} onBreath={onBreath} />
            {pace !== 'hand' && <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>}
            <button type="button" className="play" style={corner} aria-pressed={xray} onClick={() => setXray(!xray)}>Real X-ray</button>
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/xray.webp" alt="A real chest X-ray showing the ribs, lungs and diaphragm" /></div>}
      top={
        <label className="slider">
          <span>Breathe by hand</span><output>{Math.round(hand * 100) >= 97 ? 'Full' : hand <= 0.03 ? 'Out' : ''}</output>
          <input type="range" min="0" max="100" aria-label="Breathe by hand: out to in" value={Math.round(hand * 100)} onChange={(e) => byHand(Number(e.target.value) / 100)} />
        </label>
      }
      parts={[
        {
          name: 'Watch', body: <>
            <div className="row" role="radiogroup" aria-label="How to breathe">
              {MODES.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={pace === id} onClick={() => setPace(id)}>{name}</button>)}
            </div>
            <div className="row" role="radiogroup" aria-label="Look from">
              {(['front', 'side'] as const).map((v) => <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)}>{v === 'front' ? 'From the front' : 'From the side'}</button>)}
            </div>
            <div className="meter" data-testid="breath" data-direction={breath.direction}>
              <p><b>{say.head}</b></p>
              <p>Ribs: {say.ribs}<br />Diaphragm: {say.diaphragm}<br />Space {say.space}. Air {say.air}.</p>
              <p>Air in the lungs (never empty)</p>
              <div className="bar" role="meter" aria-label="Air in the lungs" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(airInLungs(breath.level) * 100)}><i style={{ width: `${airInLungs(breath.level) * 100}%` }} /></div>
            </div>
          </>,
        },
        {
          name: 'Try', body: (
            <section className="mission" aria-label="Challenge: breathe by hand">
              <h2>Challenge: your turn</h2>
              <p>Use the slider. Take the deepest breath in, then breathe right out.</p>
              <ul data-testid="found">
                <li data-done={done.includes('full')}>{done.includes('full') ? '✓' : '?'} Deep breath in</li>
                <li data-done={done.includes('empty')}>{done.includes('empty') ? '✓' : '?'} Right out</li>
              </ul>
              {done.includes('empty') && <p role="status"><b>Look at the lungs: not empty.</b> Some air always stays in them (residual volume).</p>}
            </section>
          ),
        },
        {
          name: 'Predict', body: (
            <section className="mission" aria-label="Challenge: predict">
              <h2>Challenge: predict</h2>
              <p>{PREDICT.q}</p>
              <div className="options">
                {PREDICT.options.map((o, i) => <button key={o} type="button" data-mark={predicted === i ? (i === PREDICT.answer ? 'right' : 'wrong') : ''} onClick={() => setPredicted(i)}>{predicted === i ? (i === PREDICT.answer ? '✓ ' : '✗ ') : ''}{o}</button>)}
              </div>
            </section>
          ),
        },
      ]} />
  );
}
