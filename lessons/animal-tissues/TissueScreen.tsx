import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen, usePhone } from '../../src/engine/ui/parts';
import { BodyStage } from './BodyStage';
import { PLACES, TISSUES } from './content';
import { answer, JOBS, nextJob, START, type Kind } from './tissues';

export function TissueScreen({ page, webgl }: ScreenProps) {
  const [kind, setKind] = useState<Kind | null>(null);
  const [at, setAt] = useState<string | null>(null);
  const [circle, setCircle] = useState(true);
  const [round, setRound] = useState(START);
  const tissue = TISSUES.find((t) => t.id === kind);
  const places = PLACES.filter((p) => p.kind === kind);
  const place = PLACES.find((p) => p.id === at) ?? null;
  const job = JOBS[round.at];
  const phone = usePhone();

  const look = (to: Kind) => { setKind(to); setAt(null); };
  // Choosing a place again takes you back to the whole tissue.
  const choose = (id: string) => { setAt(id === at && circle ? null : id); setCircle(true); };
  const pick = (to: Kind) => {
    const now = answer(round, to);
    setRound(now);
    if (now.solved) look(to);
  };

  return (
    <Screen page={page} caption="A model of real human anatomy: drag to turn it. Circles show real photos of other samples."
      stage={webgl
        ? <BodyStage kind={kind} place={place} circle={circle} onChoose={choose} onCircle={setCircle} />
        : <div className="photo"><img className="fallback" src={place?.photo?.image ?? '/img/columnar.webp'} alt={place?.photo?.name ?? 'Covering tissue under the microscope'} /></div>}
      top={
        <div className="row" role="radiogroup" aria-label="Which tissue to show">
          {TISSUES.map((t) => <button key={t.id} type="button" role="radio" aria-checked={kind === t.id} onClick={() => look(t.id)}>{t.button}</button>)}
        </div>
      }
      parts={[
        {
          name: 'Places', body: tissue ? (
            <>
              {/* A phone has room for the tissue or for one of its places, not both. */}
              {!(phone && place) && <p><b>{tissue.name}.</b> {tissue.text}</p>}
              <LabelList labels={places} chosen={at} onChoose={choose} />
            </>
          ) : (
            <div className="note"><strong>Four tissues</strong><p>A group of similar cells working together is a tissue. Tap one of the four names above to find it in the body.</p></div>
          ),
        },
        {
          name: 'Challenge', body: (
            <section className="mission" aria-label="Challenge">
              <h2>Challenge: which tissue does the job?</h2>
              {job ? (
                <>
                  <p data-job={job.id}><b>{round.at + 1} of {JOBS.length}.</b> {job.task}</p>
                  <div className="choices">
                    {/* A phone keeps only the right answer once found, to leave room for the reason. */}
                    {TISSUES.filter((t) => !(phone && round.solved) || t.id === job.answer).map((t) => (
                      <button key={t.id} type="button" disabled={round.solved || round.wrong.includes(t.id)} data-mark={round.solved && t.id === job.answer ? 'right' : round.wrong.includes(t.id) ? 'wrong' : ''} onClick={() => pick(t.id)}>
                        {round.solved && t.id === job.answer ? '✓ ' : round.wrong.includes(t.id) ? '✗ ' : ''}{t.button}
                      </button>
                    ))}
                  </div>
                  <p role="status">{round.solved ? `Right. ${job.why}` : round.wrong.length ? 'Not that one. Try another.' : ''}</p>
                  {round.solved && <button type="button" className="primary" onClick={() => setRound(nextJob(round))}>{round.at + 1 === JOBS.length ? 'See my score' : 'Next job'}</button>}
                </>
              ) : (
                <>
                  <p role="status"><b>All done.</b> {round.first} of {JOBS.length} right first time.</p>
                  <button type="button" className="primary" onClick={() => setRound(START)}>Start again</button>
                </>
              )}
            </section>
          ),
        },
      ]} />
  );
}
