import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { BrainStage } from './BrainStage';
import { CHOICES, HINT, isChoice, JOBS, next, pick, START } from './brain';
import { asLabels, NoWebgl } from './ViewScreen';
import { JOB_VIEW, PART_NAMES } from './views';

const BUTTON: Record<(typeof CHOICES)[number], string> = { fore: 'Fore-brain', hunger: 'Hunger part', mid: 'Mid-brain', cerebellum: 'Cerebellum', medulla: 'Medulla' };

/** "Which part does the job?": first learn the parts on the cut brain, then answer ten everyday situations. */
export function JobsScreen({ page, webgl }: ScreenProps) {
  const [mode, setMode] = useState<'learn' | 'play'>('play');
  const [chosen, setChosen] = useState<string | null>(null);
  const [game, setGame] = useState(START);
  const playing = mode === 'play';
  const job = JOBS[game.at];
  const last = game.wrong.at(-1);
  // During the challenge only a right answer lights the brain, so nothing is given away.
  const lit = playing ? (game.solved && job ? job.answer : null) : chosen;
  const tap = (id: string) => {
    if (!playing) setChosen(id);
    else if (isChoice(id)) setGame((g) => pick(g, id));
  };
  return (
    <Screen page={page}
      caption={webgl ? JOB_VIEW.note : 'The 3D model needs a newer browser. Use the buttons to answer.'}
      stage={webgl ? <BrainStage view={JOB_VIEW} chosen={lit} onChoose={tap} onClose={() => setChosen(null)} plain /> : <NoWebgl />}
      top={
        <div className="row" role="radiogroup" aria-label="What to do">
          {([['play', 'Challenge'], ['learn', 'Learn the parts']] as const).map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => { setMode(id); setChosen(null); }}>{name}</button>)}
        </div>
      }
      parts={[{
        name: 'Jobs',
        body: !playing ? <LabelList labels={asLabels(JOB_VIEW)} chosen={chosen} onChoose={setChosen} /> : job ? (
          <section className="mission" aria-label="Challenge" data-testid="job" data-job={job.id}>
            <h2>Job {game.at + 1} of {JOBS.length}: which part leads it?</h2>
            <p><strong>{job.scene}</strong></p>
            <div className="choices" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 6 }}>
              {CHOICES.map((id, i) => (
                <button key={id} type="button" data-choice={id} disabled={game.solved || game.wrong.includes(id)} onClick={() => tap(id)}
                  style={{ gridColumn: `span ${i < 3 ? 2 : 3}`, padding: '4px 4px', fontSize: '0.875rem', lineHeight: 1.2, ...(game.solved && id === job.answer ? { background: '#e6f4ea', borderColor: 'var(--accent)', color: '#0d4f25' } : game.wrong.includes(id) ? { background: '#fdeae4', borderColor: '#d4532e', color: '#8a2a10' } : {}) }}>
                  {game.solved && id === job.answer ? '✓ ' : game.wrong.includes(id) ? '✗ ' : ''}{webgl ? `${i + 1}. ` : ''}{BUTTON[id]}
                </button>
              ))}
            </div>
            <p role="status">{game.solved ? `Right. ${job.why}` : last ? `Not that one. ${HINT[last]}` : webgl ? 'Tap a button, or a number on the brain.' : 'Tap a button.'}</p>
            {game.solved && <button type="button" className="primary" onClick={() => setGame(next)}>{game.at + 1 === JOBS.length ? 'See how you did' : 'Next job'}</button>}
          </section>
        ) : (
          <section className="mission" aria-label="Challenge" data-testid="job-done">
            <h2>All {JOBS.length} jobs done</h2>
            <p role="status">You got {game.first} of {JOBS.length} right at the first try.</p>
            <p>Remember: the {PART_NAMES.fore.toLowerCase()} thinks and chooses, the {PART_NAMES.cerebellum.toLowerCase()} balances, the {PART_NAMES.medulla.toLowerCase()} runs jobs you never think about.</p>
            <button type="button" className="primary" onClick={() => setGame(START)}>Play again</button>
          </section>
        ),
      }]} />
  );
}
