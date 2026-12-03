import { useState } from 'react';
import { CodeStage } from '../../src/engine/three/CodeStage';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { VESSEL_PARTS } from './content';
import { VESSEL_ANCHORS, VesselScene } from './Vessel3D';

export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PACES = [['Slow', 0.25], ['Faster', 0.8]] as const;

export function VesselScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [playing, setPlaying] = useState(() => !still());
  const [pace, setPace] = useState<number>(PACES[0][1]);
  return (
    <Screen page={page} caption="A model of a small vessel cut open, not a photo. Real blood is far more crowded."
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <CodeStage studio parts={VESSEL_PARTS} anchors={VESSEL_ANCHORS} chosen={chosen} onChoose={setChosen} from={[0.12, 0.1, 1]} radius={2.75} label="A model of a blood vessel cut open, with blood cells flowing through it.">
              {(tools) => <VesselScene tools={tools} playing={playing} pace={pace} />}
            </CodeStage>
            <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/sem.webp" alt="Real blood cells seen with an electron microscope" /></div>}
      parts={[
        { name: 'Parts', body: <LabelList labels={VESSEL_PARTS} chosen={chosen} onChoose={setChosen} /> },
        {
          name: 'Flow', body: (
            <div className="meter">
              <p><b>A tissue that flows</b></p>
              <p>Blood is a fluid connective tissue: cells carried in a liquid.</p>
              <p>It moves in arteries, veins and capillaries.</p>
              <div className="row" role="group" aria-label="Speed of the model">
                {PACES.map(([name, v]) => <button key={name} type="button" aria-pressed={pace === v} onClick={() => { setPace(v); setPlaying(true); }}>{name}</button>)}
              </div>
            </div>
          ),
        },
      ]} />
  );
}
