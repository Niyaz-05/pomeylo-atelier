import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { JointStage } from './JointStage';
import { allows, CHALLENGES, joint, JOINTS, KINDS, MOTIONS, type JointId, type Motion, type Tried } from './joints';

export function JointsScreen({ page, webgl }: ScreenProps) {
  const [id, setId] = useState<JointId>('elbow');
  const [motion, setMotion] = useState<Motion | null>(null);
  const [tried, setTried] = useState<Tried[]>([]);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const j = joint(id), kind = KINDS[j.kind];
  const move = (m: Motion) => { setMotion(m); setTried((t) => [...new Set<Tried>([...t, `${id}:${m}`])]); };
  const all = CHALLENGES.every((c) => c.met(tried));

  return (
    <Screen page={page}
      caption={webgl ? 'Simplified movement. Orange: moving side. Blue: joint centre or line.' : 'The 3D model needs a newer browser.'}
      stage={webgl ? <JointStage id={id} motion={motion} still={still} /> : <div className="photo"><img className="fallback" src="/img/knee.webp" alt="An X-ray of a knee" /></div>}
      top={(
        <div className="choices" role="radiogroup" aria-label="Joint" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {JOINTS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={id === x.id} onClick={() => { setId(x.id); setMotion(null); }}>{x.name}</button>)}
        </div>
      )}
      parts={[
        {
          name: 'Move', body: <>
            <div className="row" role="group" aria-label="Try to move it">
              {MOTIONS.map((m) => <button key={m.id} type="button" aria-pressed={motion === m.id} onClick={() => move(m.id)}>{m.name}</button>)}
            </div>
            <div className="note" aria-live="polite" data-testid="result" data-allowed={motion ? allows(id, motion) : ''}>
              {motion ? <><strong>{allows(id, motion) ? 'It moves' : 'It will not move'}</strong><p>{j.try[motion]}</p></> : <p>Try each of the three movements.</p>}
            </div>
          </>,
        },
        { name: 'About', body: <><h2>{kind.name}</h2><p>{kind.text} {j.where}</p></> },
        {
          name: 'Tasks', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <ul data-testid="found">
                {CHALLENGES.map((c) => <li key={c.id} data-done={c.met(tried)}>{c.met(tried) ? '✓' : '○'} {c.text}</li>)}
              </ul>
              {all && <p role="status"><b>All done.</b></p>}
            </section>
          ),
        },
      ]} />
  );
}
