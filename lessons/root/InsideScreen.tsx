import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { INSIDE_NOTE, PARTS, ROOT_NOTE } from './content';
import { Root3D } from './Root3D';
import { START, TASKS, answer, type Progress } from './tasks';

export function InsideScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  /** How far the challenge has got; null before it is started. */
  const [game, setGame] = useState<Progress | null>(null);
  const task = game ? TASKS[game.at] : undefined;
  const nameOf = (id: string | null) => PARTS.find((p) => p.id === id)?.name;

  const choose = (id: string | null) => {
    setChosen(id);
    if (game) setGame(answer(game, id));
  };
  const start = () => { setChosen(null); setGame(START); };

  return (
    <Screen page={page}
      caption={webgl ? INSIDE_NOTE : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <Root3D chosen={chosen} onChoose={choose} /> : <div className="photo"><img className="fallback" src="/img/hairs.webp" alt="A real young root with root hairs in soil" /></div>}
      parts={[
        { name: 'Parts', body: <LabelList labels={PARTS} chosen={chosen} onChoose={choose} /> },
        {
          name: 'Find it', body: (
            <section className="mission" aria-label="Challenge" data-testid="find" data-done={game?.at ?? 0}>
              <h2>Find it: {game?.at ?? 0} of {TASKS.length}</h2>
              {!game && <><p>Read a clue, then tap that part on the model or in the list.</p><button type="button" onClick={start}>Start</button></>}
              {game && task && <>
                <p>Tap the part that <b>{task.clue}</b>.</p>
                <p role="status">{game.wrong ? `That is ${nameOf(game.wrong)}. Try another.` : game.at ? 'Right. Here is the next clue.' : 'Tap a number or a part.'}</p>
              </>}
              {game && !task && <><p role="status"><b>All found.</b> Now see how water gets in.</p><button type="button" onClick={start}>Play again</button></>}
            </section>
          ),
        },
        { name: 'About', body: <p>{ROOT_NOTE}</p> },
      ]} />
  );
}
