import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen, useSize } from '../../src/engine/ui/parts';
import { ABOUT, MICROBES, MODEL_NOTE } from './content';
import { HALF, Microbes3D } from './Microbes3D';

export function MicrobesScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [box, area] = useSize<HTMLDivElement>();
  // The ball the camera must fit: set by the height on a wide picture, by the width on a narrow one.
  const aspect = area.h ? area.w / area.h : 1.6;
  const radius = aspect >= 1 ? Math.max(HALF[1] + 0.2, HALF[0] / aspect) : HALF[0];
  return (
    <Screen page={page}
      caption={webgl ? MODEL_NOTE : 'The 3D models need a newer browser. The names are below, with real photos on the Microscope page.'}
      stage={
        <div ref={box} style={{ position: 'absolute', inset: 0 }}>
          {webgl ? <Microbes3D chosen={chosen} onChoose={setChosen} radius={radius} />
            : <div className="photo"><img className="fallback" src="/img/yeast.webp" alt="Real yeast cells under a microscope" /></div>}
        </div>
      }
      parts={[
        { name: 'Names', body: <LabelList labels={MICROBES} chosen={chosen} onChoose={setChosen} /> },
        { name: 'About', body: <><p>{ABOUT.what}</p><p>{ABOUT.where}</p><p>{ABOUT.groups}</p></> },
      ]} />
  );
}
