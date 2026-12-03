import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Screen } from '../../src/engine/ui/parts';
import { PhotoView } from '../../src/engine/ui/PhotoView';
import { CASES, KIND_NAMES, MUSCLE_NAMES, NEW_GAME, next, picture, tap, type Choice } from './identify';

export function IdentifyScreen({ page }: ScreenProps) {
  const [game, setGame] = useState(NEW_GAME);
  const [hint, setHint] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const over = game.at >= CASES.length;
  const item = CASES[Math.min(game.at, CASES.length - 1)]!;
  const photo = picture(item);
  const done = over || game.asking === 'done';
  const names: Record<string, string> = game.asking === 'muscle' ? MUSCLE_NAMES : KIND_NAMES;
  const press = (choice: Choice) => {
    const now = tap(game, choice);
    setGame(now);
    if (now.asking !== game.asking) setHint(false);
  };
  const move = (to: typeof game) => { setGame(to); setHint(false); setChosen(null); };

  return (
    <Screen page={page}
      caption={done ? 'Tap the number to see the clue close up.' : 'A piece of a real microscope photo, dyed to show the cells. Drag or zoom to look closer.'}
      stage={<PhotoView key={item.id} image={photo.image} size={photo.size} alt="A mystery tissue under the microscope" labels={done ? [photo.clue] : []} chosen={chosen} onChoose={setChosen} />}
      parts={[{
        name: 'Identify', body: over ? (
          <section className="mission" aria-label="Result">
            <h2>All {CASES.length} pictures done</h2>
            <p role="status">You named <b>{game.score} of {CASES.length}</b> without a wrong tap.</p>
            <button type="button" className="primary" onClick={() => move(NEW_GAME)}>Start again</button>
          </section>
        ) : (
          <section className="mission" aria-label="Challenge" data-picture={item.id}>
            <h2>Picture {game.at + 1} of {CASES.length} · score {game.score}</h2>
            {game.asking !== 'done' ? (
              <>
                <p><b>{game.asking === 'kind' ? 'Which tissue is this?' : 'Yes, muscle. Which kind?'}</b></p>
                <div className="choices">
                  {Object.entries(names).map(([id, name]) => (
                    <button key={id} type="button" disabled={game.wrong.includes(id as Choice)} data-mark={game.wrong.includes(id as Choice) ? 'wrong' : ''} onClick={() => press(id as Choice)}>
                      {game.wrong.includes(id as Choice) ? '✗ ' : ''}{name}
                    </button>
                  ))}
                </div>
                {hint ? <p role="status">{item.hint}</p> : <button type="button" onClick={() => setHint(true)}>{game.wrong.length ? 'Not that one. Show a hint' : 'Show a hint'}</button>}
              </>
            ) : (
              <>
                <div className="note" role="status"><strong>✓ {item.name}</strong><p>{item.clue}</p></div>
                <button type="button" className="primary" onClick={() => move(next(game))}>{game.at + 1 === CASES.length ? 'See my score' : 'Next picture'}</button>
              </>
            )}
          </section>
        ),
      }]} />
  );
}
