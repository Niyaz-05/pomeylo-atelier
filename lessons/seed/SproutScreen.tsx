import { useEffect, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen, useSize } from '../../src/engine/ui/parts';
import { BREATHES, image, STAGES } from './content';
import { explain, goals, LAST, stageOf, type Goal, type Need, type Setup } from './germination';

const SWITCHES: [Need, string, string][] = [['water', 'Water', 'No water'], ['air', 'Air', 'No air'], ['warmth', 'Warm', 'Cold']];
const CHALLENGES: [Goal, string][] = [['seedling', 'Seedling'], ['water', 'No water'], ['air', 'No air'], ['warmth', 'Cold']];
const PHOTO = image('stages');

/** One stage cut from the photograph, as large as its box allows, with its parts named. */
function Close({ stage }: { stage: number }) {
  const [box, area] = useSize<HTMLDivElement>();
  const [x, y, w, h] = STAGES[stage]!.box;
  // The first stages are tiny on the photo: enlarging them further would only blur them.
  const scale = Math.min(area.w / w, area.h / h, 1.7) || 0;
  const [pw, ph] = PHOTO.size;
  return (
    <div className="stage-area" ref={box}>
      <div className="stage-cut" style={{ width: w * scale, height: h * scale }}>
        <img src={PHOTO.image} alt={`Real photo of a bean at stage ${stage + 1} of ${LAST + 1}`} style={{ width: pw * scale, height: ph * scale, left: -x * scale, top: -y * scale }} />
      </div>
      {scale > 0 && STAGES[stage]!.marks.map((m) => (
        <span key={m.name} className="mark" style={{ left: area.w / 2 + (m.at[0] - x - w / 2) * scale, top: area.h / 2 + (m.at[1] - y - h / 2) * scale }}>{m.name}</span>
      ))}
    </div>
  );
}

export function SproutScreen({ page }: ScreenProps) {
  const [setup, setSetup] = useState<Setup>({ water: true, air: true, warmth: true });
  const [wait, setWait] = useState(0);
  const [done, setDone] = useState<Goal[]>([]);
  const stage = stageOf(setup, wait);
  const say = explain(setup, wait);

  useEffect(() => {
    const now = goals(setup, wait);
    setDone((d) => (now.every((g) => d.includes(g)) ? d : [...new Set([...d, ...now])]));
  }, [setup, wait]);

  const [pw, ph] = PHOTO.size;
  return (
    <Screen page={page} caption="Real photos of navy beans at seven stages (days not recorded). The switches are a model: they pick which photo to show."
      stage={
        <div className="sprout" data-testid="sprout" data-stage={stage}>
          <figure className="sprout-close">
            <figcaption>Stage {stage + 1} of {LAST + 1}</figcaption>
            <Close stage={stage} />
          </figure>
          <svg className="strip" viewBox={`0 90 ${pw} ${ph - 90}`} role="img" aria-label={`All seven stages side by side; stage ${stage + 1} is ringed.`}>
            <image href={PHOTO.image} width={pw} height={ph} />
            {/* The stages not yet reached are faded, as one band to the right. */}
            {stage < LAST && <rect x={STAGES[stage + 1]!.box[0] + 8} y="0" width={pw - STAGES[stage + 1]!.box[0] - 8} height={ph} fill="#0b100c" opacity="0.66" />}
            <rect x={STAGES[stage]!.box[0]} y={STAGES[stage]!.box[1]} width={STAGES[stage]!.box[2]} height={STAGES[stage]!.box[3]} rx="18" fill="none" stroke="#e08a00" strokeWidth="12" />
          </svg>
        </div>
      }
      parts={[
        {
          name: 'Set-up', body: <>
            <div className="row" role="group" aria-label="What the seed gets">
              {SWITCHES.map(([need, yes, no]) => (
                <button key={need} type="button" data-need={need} aria-pressed={setup[need]} onClick={() => setSetup({ ...setup, [need]: !setup[need] })}>{setup[need] ? `✓ ${yes}` : `✗ ${no}`}</button>
              ))}
            </div>
            <label className="slider">
              <span>Waiting time</span><output>{wait === 0 ? 'None' : wait === LAST ? 'Long' : `${wait} of ${LAST}`}</output>
              <input type="range" min="0" max={LAST} step="1" aria-label="Waiting time" value={wait} onChange={(e) => setWait(Number(e.target.value))} />
            </label>
            <div className="meter" aria-live="polite">
              <p><b>{say.head}</b></p>
              <p>{say.why}</p>
            </div>
          </>,
        },
        {
          name: 'Challenges', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <p>1. Grow a seedling.</p>
              <p>2. Fair tests: take away just one thing, then wait long. Do this for all three.</p>
              <ul data-testid="found">{CHALLENGES.map(([id, name]) => <li key={id} data-done={done.includes(id)}>{done.includes(id) ? '✓' : '?'} {name}</li>)}</ul>
              {done.length === CHALLENGES.length
                ? <p role="status"><b>All done.</b> A seed needs water, air and suitable warmth. {BREATHES}</p>
                : <p>{BREATHES}</p>}
            </section>
          ),
        },
      ]} />
  );
}
