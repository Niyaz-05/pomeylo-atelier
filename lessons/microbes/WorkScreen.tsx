import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen, usePhone } from '../../src/engine/ui/parts';
import { PhotoView } from '../../src/engine/ui/PhotoView';
import { HARM, image, JOBS } from './content';

/** What microbes do for us and to us, each helpful job on a real photograph. */
export function WorkScreen({ page }: ScreenProps) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const job = JOBS[at]!;
  const picture = image(job.id);
  const phone = usePhone();
  const germs = HARM.map((h) => <p key={h.head}><b>{h.head}:</b> {h.text}</p>);
  return (
    <Screen page={page} caption={job.note}
      stage={<PhotoView key={job.id} image={picture.image} size={picture.size} alt={job.alt} labels={job.labels} chosen={chosen} onChoose={setChosen} />}
      parts={[
        {
          name: 'Helpers',
          body: (
            <>
              <div className="slides" role="tablist" aria-label="Helpful microbes" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
                {JOBS.map((j, i) => (
                  <button key={j.id} type="button" role="tab" aria-selected={at === i} onClick={() => { setAt(i); setChosen(null); }}>
                    <img src={image(j.id).image} alt="" /><span>{j.tab}</span>
                  </button>
                ))}
              </div>
              <h2>{job.title}</h2>
              <p>{job.who}</p>
            </>
          ),
        },
        { name: 'Parts', body: <LabelList labels={job.labels} chosen={chosen} onChoose={setChosen} /> },
        {
          name: 'Germs',
          // A phone gives this its own tab; a wider screen folds it away, so the photos' panel stays short.
          body: phone ? <>{germs}</> : <details><summary>Microbes that cause disease</summary>{germs}</details>,
        },
      ]} />
  );
}
