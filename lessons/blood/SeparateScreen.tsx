import { useEffect, useMemo, useState } from 'react';
import { CodeStage } from '../../src/engine/three/CodeStage';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, LabelList, Screen } from '../../src/engine/ui/parts';
import { LAYER_QUESTIONS, layers, type Layer } from './blood';
import { LAYER_ANCHORS, LAYER_PARTS, TubeScene } from './Tube3D';
import { still } from './VesselScreen';

const NAMES: [Layer, string][] = [['plasma', 'Top'], ['middle', 'Middle'], ['red', 'Bottom']];

export function SeparateScreen({ page, webgl }: ScreenProps) {
  const [s, setS] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, Layer>>({});
  const [real, setReal] = useState(false);
  const heights = useMemo(() => layers(s), [s]);
  const separated = s >= 1;

  useEffect(() => {
    if (!spinning) return;
    const timer = window.setInterval(() => setS((v) => Math.min(1, v + (still() ? 1 : 0.02))), 80);
    return () => window.clearInterval(timer);
  }, [spinning]);
  useEffect(() => { if (s >= 1) setSpinning(false); else setChosen(null); }, [s]);
  const solved = LAYER_QUESTIONS.every((q) => picked[q.id] === q.answer);

  return (
    <Screen page={page} caption="A model. The blood is treated so that it cannot clot. The thin middle layer is drawn thicker."
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <div className="clot-view" data-separated={s.toFixed(2)}>
              <CodeStage studio parts={separated ? LAYER_PARTS : []} anchors={LAYER_ANCHORS} chosen={chosen} onChoose={(id) => setChosen(separated && id !== 'mixed' ? id : null)}
                from={[0, 0.14, 1]} radius={2.3} label="A model of a glass tube of blood.">
                {(tools) => <TubeScene tools={tools} heights={heights} />}
              </CodeStage>
            </div>
            <button type="button" className="play" onClick={() => { if (separated) setS(0); setSpinning(!separated && !spinning); }}>{spinning ? '❚❚ Pause' : separated ? '↺ Mix again' : '▶ Spin'}</button>
            {real && <figure className="inset"><img src="/img/plasma.webp" alt="A real bag of yellow plasma" /><figcaption>Real donated plasma</figcaption></figure>}
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/plasma.webp" alt="A real bag of plasma" /></div>}
      parts={[
        {
          name: 'Layers', body: (
            <>
              <label className="slide-time">Spin the tube
                <input type="range" min="0" max="100" value={Math.round(s * 100)} onChange={(e) => { setSpinning(false); setS(Number(e.target.value) / 100); }} />
              </label>
              {separated ? <LabelList labels={LAYER_PARTS} chosen={chosen} onChoose={setChosen} /> : <div className="note"><p>Mixed blood looks the same all through. Spin it fast: heavier parts sink.</p></div>}
              <button type="button" aria-pressed={real} onClick={() => setReal(!real)}>Real photo of plasma</button>
            </>
          ),
        },
        {
          name: 'Try', body: (
            <section className="mission" aria-label="Challenge">
              <h2>Challenge: which layer?</h2>
              {!separated ? <p>First spin the tube until it has separated.</p> : LAYER_QUESTIONS.map((q) => (
                <div key={q.id} role="group" aria-label={q.q}>
                  <p>{q.q}</p>
                  <div className="row">
                    {NAMES.map(([id, name]) => <button key={id} type="button" data-mark={picked[q.id] === id ? (id === q.answer ? 'right' : 'wrong') : ''} onClick={() => setPicked({ ...picked, [q.id]: id })}>{picked[q.id] === id ? (id === q.answer ? '✓ ' : '✗ ') : ''}{name}</button>)}
                  </div>
                </div>
              ))}
              {separated && solved && <p role="status"><b>All right.</b> Blood is cells carried in plasma.</p>}
            </section>
          ),
        },
        {
          name: 'More', body: (
            <div className="meter">
              <p><b>How much of each?</b> <Beyond /></p>
              <p>Roughly: plasma a little over half, red cells most of the rest, white cells and platelets about 1 part in 100.</p>
              <p><b>Lymph (tissue fluid)</b></p>
              <p>Some fluid leaks from capillaries into the spaces between cells. It is colourless, with less protein.</p>
              <p>Lymph carries absorbed fat and returns extra fluid to the blood.</p>
            </div>
          ),
        },
      ]} />
  );
}
