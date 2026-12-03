/** Real photographs of whole roots, with their parts named. */
import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, LabelList, Screen } from '../../src/engine/ui/parts';
import { PhotoView } from '../../src/engine/ui/PhotoView';
import { FIELD } from './content';

export function PhotosScreen({ page }: ScreenProps) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const photo = FIELD[at]!;
  const title = <h2>{photo.title}{photo.beyond && <Beyond />}</h2>;
  return (
    <Screen page={page} caption={photo.note}
      stage={<PhotoView key={photo.id} image={photo.image} size={photo.size} alt={`${photo.title}: ${photo.about}`} labels={photo.labels} chosen={chosen} onChoose={setChosen} />}
      parts={[
        {
          name: 'Photos',
          body: (
            <div className="slides" role="tablist" aria-label="Photos">
              {FIELD.map((s, i) => (
                <button key={s.id} type="button" role="tab" aria-selected={at === i} onClick={() => { setAt(i); setChosen(null); }}>
                  <img src={s.image} alt="" /><span>{s.title}</span>
                </button>
              ))}
            </div>
          ),
        },
        { name: 'Parts', body: <>{title}<LabelList labels={photo.labels} chosen={chosen} onChoose={setChosen} /></> },
        { name: 'About', body: <p className="story">{photo.about}</p> },
      ]} />
  );
}
