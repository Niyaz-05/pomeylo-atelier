import { useEffect, useState } from 'react';
import { useClock } from '../../src/engine/clock';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { INSIDE, osmosis, TEXT } from './osmosis';
import { RedCell3D } from './RedCell3D';

export function WaterScreen({ page, webgl }: ScreenProps) {
  const [salt, setSalt] = useState(INSIDE);
  const [done, setDone] = useState<string[]>([]);
  const { time, playing, setPlaying } = useClock();
  const s = osmosis(salt);
  // How much of the "after salt water" photograph shows: none until the water is clearly salty.
  const salted = Math.min(1, Math.max(0, (0.97 - s.plant) / 0.12));

  useEffect(() => {
    const add = (id: string, yes: boolean) => yes && setDone((d) => (d.includes(id) ? d : [...d, id]));
    add('swell', s.animal > 1.2);
    add('pull', s.plant < 0.75);
  }, [s.animal, s.plant]);

  return (
    <Screen page={page} caption="Left: real photos of red onion skin (two different pieces). Right: a 3D model of red blood cells; blue drops are water."
      stage={
        <div className="osmosis">
          <figure data-testid="plant" data-salted={salted.toFixed(2)}>
            <img src="/img/onion.webp" alt="Real onion skin cells in plain water, full to their walls" />
            <img src="/img/plasmolysis.webp" alt="Real onion skin cells after salt water, their contents pulled away from the walls" style={{ opacity: salted }} />
            <figcaption><b>Plant cells</b> {salted > 0.5 ? 'pulled away from the walls' : 'full to the walls'}</figcaption>
          </figure>
          <figure data-testid="animal" data-size={s.animal.toFixed(2)}>
            {webgl ? <RedCell3D state={s} time={time} playing={playing} /> : <img src="/img/cheek.webp" alt="Real human cheek cells" />}
            <figcaption><b>Animal cells</b> {s.burst ? 'bursting' : s.animal > 1.08 ? 'swollen' : s.animal < 0.92 ? 'shrunken' : 'normal'}</figcaption>
          </figure>
          <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
        </div>
      }
      parts={[
        {
          name: 'Controls', body: <>
            <label className="slider">
              <span>Salt outside</span><output>{salt < INSIDE - 0.03 ? 'Less' : salt > INSIDE + 0.03 ? 'More' : 'Same'}</output>
              <input type="range" min="0" max="100" aria-label="Salt outside" value={Math.round(salt * 100)} onChange={(e) => setSalt(Number(e.target.value) / 100)} />
            </label>
            <p className="small">“Same” means as much salt outside as inside the cells.</p>
            <div className="meter" data-flow={s.flow} aria-live="polite">
              <p><b>{TEXT[s.flow].water}</b></p>
              <p>{s.burst ? 'The animal cell takes in so much water that it can burst.' : TEXT[s.flow].animal}</p>
              <p>{TEXT[s.flow].plant}</p>
            </div>
          </>,
        },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <p>1. Make the animal cells swell.</p>
              <p>2. Make the plant cells’ contents pull away from their walls.</p>
              <ul data-testid="found">{[['swell', 'Swollen'], ['pull', 'Pulled away']].map(([id, name]) => <li key={id} data-done={done.includes(id!)}>{done.includes(id!) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === 2 && <p role="status"><b>Both done.</b> Water moves across the membrane towards the saltier side (osmosis).</p>}
            </section>
          ),
        },
      ]} />
  );
}
