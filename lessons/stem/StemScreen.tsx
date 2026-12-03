import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { PLANT_PARTS, STEM_NOTE, WASTE_NOTE } from './content';
import { Plant3D } from './Plant3D';

export function StemScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <Screen page={page}
      caption={webgl ? STEM_NOTE : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl
        ? <Plant3D parts={PLANT_PARTS} chosen={chosen} onChoose={setChosen} label="A see-through model of a young plant, with water tubes and food tubes running from the roots to the leaves." />
        : <div className="photo"><img className="fallback" src="/img/section.webp" alt="A real young stem sliced across, with a ring of tube bundles" /></div>}
      parts={[
        { name: 'Parts', body: <LabelList labels={PLANT_PARTS} chosen={chosen} onChoose={setChosen} /> },
        {
          name: 'About', body: <>
            <p>A stem holds the leaves and links them with the roots. Inside it run two kinds of tubes: <b>xylem</b> for water and <b>phloem</b> for food.</p>
            <p>{WASTE_NOTE}</p>
          </>,
        },
      ]} />
  );
}
