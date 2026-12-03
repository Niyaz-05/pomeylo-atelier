import { useState } from 'react';
import { PhotoView } from '../ui/PhotoView';
import { Beyond, LabelList, Screen } from '../ui/parts';
import { useLesson } from '../context';
import type { ScreenProps } from '../types';

const MAGNIFY_TIP = '×40 means the microscope made things look 40 times wider than they are. ×400 is ten times more than ×40. On your screen the size also changes when you zoom.';

export function MicroscopeScreen({ page }: ScreenProps) {
  const SLIDES = useLesson().lesson.slides!;
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const slide = SLIDES[at]!;
  const title = <h2>{slide.title} <small data-testid="mag">{slide.mag}</small>{slide.beyond && <Beyond />}</h2>;
  return (
    <Screen page={page}
      caption={<>{slide.note}{!slide.scale && ' No scale bar: the real size was not recorded with this photo.'}</>}
      stage={<PhotoView key={slide.id} image={slide.image} size={slide.size} alt={`${slide.title}: ${slide.about}`} scale={slide.scale} labels={slide.labels} chosen={chosen} onChoose={setChosen} />}
      parts={[
        {
          name: 'Views',
          body: (
            <div className="slides" role="tablist" aria-label="Microscope views">
              {SLIDES.map((s, i) => (
                <button key={s.id} type="button" role="tab" aria-selected={at === i} onClick={() => { setAt(i); setChosen(null); }}>
                  <img src={s.image} alt="" /><span>{s.title}</span><small>{s.mag}</small>
                </button>
              ))}
            </div>
          ),
        },
        { name: 'Parts', body: <>{title}<LabelList labels={slide.labels} chosen={chosen} onChoose={setChosen} /></> },
        {
          name: 'About',
          body: (
            <>
              <p>{slide.about}</p>
              <details>
                <summary>What does ×40 or ×400 mean?</summary>
                <p>{MAGNIFY_TIP}</p>
              </details>
            </>
          ),
        },
      ]} />
  );
}
