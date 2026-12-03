import { useState } from 'react';
import { Leaf3D } from '../three/Leaf3D';
import { PhotoView } from '../../../src/engine/ui/PhotoView';
import { LabelList, Screen } from '../../../src/engine/ui/parts';
import type { ScreenProps } from '../../../src/engine/types';
import { BACKLIT_NOTE, LEAF_SIDES } from '../content';

export function LeafScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [backlit, setBacklit] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const side = LEAF_SIDES[flipped ? 'under' : 'top'];
  // A new view starts with nothing chosen, so the words always match the picture.
  const view = (light: boolean, under: boolean) => { setBacklit(light); setFlipped(under); setChosen(null); };
  return (
    <Screen page={page}
      caption={backlit ? <><b>Notice:</b> {BACKLIT_NOTE} (A computer effect on the real scan.)</> : side.caption}
      stage={webgl
        ? <Leaf3D backlit={backlit} flipped={flipped} chosen={chosen} onChoose={setChosen} />
        : <PhotoView key={side.image} image={side.image} size={side.size} alt={side.caption} labels={side.labels} chosen={chosen} onChoose={setChosen} />}
      top={
        <div className="row">
          {webgl && <button type="button" aria-pressed={backlit} onClick={() => view(!backlit, flipped)}>☀ Hold to the light: {backlit ? 'On' : 'Off'}</button>}
          <button type="button" aria-pressed={flipped} onClick={() => view(backlit, !flipped)}>↻ See underneath: {flipped ? 'On' : 'Off'}</button>
          {(backlit || flipped) && <button type="button" className="reset" onClick={() => view(false, false)}>Back to normal</button>}
        </div>
      }
      parts={[{ name: 'Parts', body: <LabelList labels={side.labels} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
