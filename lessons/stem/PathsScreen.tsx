import { useMemo, useState } from 'react';
import { useClock } from '../../src/engine/clock';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { PATH_NOTE, PATH_PARTS } from './content';
import { BEGIN, FOOD_TEXT, START, TRACES, WATER_TEXT, flow, nextTrace, tap, traced, type Progress, type Setting } from './paths';
import { Plant3D } from './Plant3D';

const SWITCHES: { key: keyof Setting; label: string; options: [string, string][] }[] = [
  { key: 'show', label: 'Show', options: [['water', 'Water'], ['food', 'Food'], ['both', 'Both']] },
  { key: 'time', label: 'Time', options: [['day', 'Day'], ['night', 'Night']] },
  { key: 'sink', label: 'Food to', options: [['roots', 'Roots'], ['tip', 'Tip'], ['both', 'Both']] },
];

export function PathsScreen({ page, webgl }: ScreenProps) {
  const [setting, setSetting] = useState<Setting>(START);
  const [chosen, setChosen] = useState<string | null>(null);
  /** The tracing challenge; null before it is started. */
  const [game, setGame] = useState<Progress | null>(null);
  const { time, playing, setPlaying } = useClock();
  const now = flow(setting);
  // The beads start part of the way along, so that a paused picture still shows them on their roads.
  const moving = useMemo(() => ({ flow: flow(setting), time: time + 3 }), [setting, time]);
  const trace = game ? TRACES[game.trace] : undefined;
  const done = !!game && traced(game);
  const nameOf = (id: string | null) => PATH_PARTS.find((p) => p.id === id)?.name;

  const choose = (id: string | null) => {
    setChosen(id);
    if (game) setGame(tap(game, id));
  };
  const go = (next: Progress) => {
    setChosen(null);
    setGame(next);
    const to = TRACES[next.trace];
    if (to) setSetting((s) => ({ ...s, ...to.setting }));
  };

  return (
    <Screen page={page}
      caption={webgl ? PATH_NOTE : 'The 3D model needs a newer browser. The words beside it still change.'}
      stage={
        <div className="journey" data-water={now.water.shown ? now.water.driver : 'off'} data-up={now.food.up} data-down={now.food.down}>
          {webgl ? <Plant3D parts={PATH_PARTS} chosen={chosen} onChoose={choose} moving={moving} label="A see-through model of a plant with beads of water and food moving through it." />
            : <div className="photo"><img className="fallback" src="/img/bundle.webp" alt="Real xylem and phloem in a sunflower stem" /></div>}
          {webgl && <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>}
        </div>
      }
      parts={[
        {
          name: 'Flow', body: <>
            {SWITCHES.map((s) => (
              <div key={s.key} className="switch" role="group" aria-label={s.label}>
                <span>{s.label}</span>
                {s.options.map(([value, name]) => (
                  <button key={value} type="button" aria-pressed={setting[s.key] === value} disabled={s.key === 'sink' && setting.show === 'water'}
                    onClick={() => setSetting({ ...setting, [s.key]: value })}>{name}</button>
                ))}
              </div>
            ))}
            <div className="meter" data-testid="story" aria-live="polite">
              {now.water.shown && <p><i className="dot water" aria-hidden="true" />{WATER_TEXT[setting.time]}</p>}
              {(now.food.up || now.food.down) && <p><i className="dot food" aria-hidden="true" />{FOOD_TEXT[setting.sink]}</p>}
            </div>
          </>,
        },
        {
          name: 'Trace it', body: (
            <section className="mission" aria-label="Challenge" data-testid="trace" data-trace={game?.trace ?? 0} data-step={game?.step ?? 0}>
              <h2>Trace the path{game && trace ? `: ${game.trace + 1} of ${TRACES.length}` : ''}</h2>
              {!game && <><p>Tap the parts in the order that water or food passes through them.</p><button type="button" onClick={() => go(BEGIN)}>Start</button></>}
              {game && trace && <>
                <p><b>{trace.clue}</b></p>
                <ol className="stops">{trace.stops.map((stop, i) => <li key={stop} data-done={i < game.step}>{i < game.step ? `✓ ${nameOf(stop)}` : `${i + 1}. ?`}</li>)}</ol>
                <p role="status">{done ? 'That is the whole path.' : game.wrong ? `${nameOf(game.wrong)} is not the next stop. Try again.` : game.step ? 'Right. Where next?' : 'Tap where it starts, on the model or a name.'}</p>
                {done && <button type="button" onClick={() => go(nextTrace(game))}>{game.trace + 1 < TRACES.length ? 'Next path' : 'Finish'}</button>}
              </>}
              {game && !trace && <><p role="status"><b>All three traced.</b> Water goes up in xylem. Food goes up or down in phloem.</p><button type="button" onClick={() => go(BEGIN)}>Play again</button></>}
            </section>
          ),
        },
        { name: 'Parts', body: <LabelList labels={PATH_PARTS} chosen={chosen} onChoose={choose} /> },
      ]} />
  );
}
