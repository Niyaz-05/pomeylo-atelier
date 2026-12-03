import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { STEM_NOTE, STEM_PARTS, TISSUE_NOTE, TUBE_NOTE, TUBE_PARTS } from './content';
import { Stem3D } from './Stem3D';
import { START, STEM_TASKS, TUBE_TASKS, answer, type Progress, type Task } from './tasks';
import { Tubes3D } from './Tubes3D';

const VIEWS = [{ id: 'stem', name: 'Whole stem' }, { id: 'tubes', name: 'Inside the tubes' }] as const;
type View = (typeof VIEWS)[number]['id'];

export function StemScreen({ page, webgl }: ScreenProps) {
  const [view, setView] = useState<View>('stem');
  const [chosen, setChosen] = useState<string | null>(null);
  /** How far each view's challenge has got; null before it is started. */
  const [games, setGames] = useState<Record<View, Progress | null>>({ stem: null, tubes: null });
  const parts = view === 'stem' ? STEM_PARTS : TUBE_PARTS;
  const tasks: Task<string>[] = view === 'stem' ? STEM_TASKS : TUBE_TASKS;
  const game = games[view];
  const task = game ? tasks[game.at] : undefined;
  const nameOf = (id: string | null) => parts.find((p) => p.id === id)?.name;

  const choose = (id: string | null) => {
    setChosen(id);
    if (game) setGames({ ...games, [view]: answer(tasks, game, id) });
  };
  const start = () => { setChosen(null); setGames({ ...games, [view]: START }); };

  return (
    <Screen key={view} page={page}
      caption={webgl ? (view === 'stem' ? STEM_NOTE : TUBE_NOTE) : 'The 3D model needs a newer browser. The names and jobs of the tissues are below.'}
      stage={!webgl ? <div className="photo"><img className="fallback" src="/img/bundle.webp" alt="Real xylem and phloem in a sunflower stem" /></div>
        : view === 'stem' ? <Stem3D chosen={chosen} onChoose={choose} /> : <Tubes3D chosen={chosen} onChoose={choose} />}
      top={
        <div className="row" role="radiogroup" aria-label="Which model">
          {VIEWS.map((v) => <button key={v.id} type="button" role="radio" aria-checked={view === v.id} onClick={() => { setView(v.id); setChosen(null); }}>{v.name}</button>)}
        </div>
      }
      parts={[
        { name: 'Parts', body: <LabelList labels={parts} chosen={chosen} onChoose={choose} /> },
        {
          name: 'Find it', body: (
            <section className="mission" aria-label="Challenge" data-testid="find" data-done={game?.at ?? 0}>
              <h2>Find it: {game ? Math.min(game.at, tasks.length) : 0} of {tasks.length}</h2>
              {!game && <><p>Read a clue, then tap that part on the model.</p><button type="button" onClick={start}>Start</button></>}
              {game && task && <>
                <p>Tap the part that <b>{task.clue}</b>.</p>
                <p role="status">{game.wrong ? `That is ${nameOf(game.wrong)}. Try another.` : game.at ? 'Right. Here is the next clue.' : 'Tap a number or a tissue.'}</p>
              </>}
              {game && !task && <><p role="status"><b>All found.</b> {view === 'stem' ? 'Now try the other model.' : 'You know the cells of xylem and phloem.'}</p><button type="button" onClick={start}>Play again</button></>}
            </section>
          ),
        },
        { name: 'About', body: <p>{TISSUE_NOTE}</p> },
      ]} />
  );
}
