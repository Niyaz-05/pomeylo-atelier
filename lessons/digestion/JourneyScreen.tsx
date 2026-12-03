import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { Beyond, Screen } from '../../src/engine/ui/parts';
import { Body3D } from './Body3D';
import { follow, foodAt, FOODS, MIXED, ORDER, PLACES, QUESTIONS, STATIONS, type Food } from './digestion';

const place = (id: string) => PLACES.find((p) => p.id === id)!.name;

/** Tap the places in order, or say where something happens. Every tap is checked. */
function Challenge() {
  const [kind, setKind] = useState<'order' | 'where'>('order');
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [asked, setAsked] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const q = QUESTIONS[asked]!;
  const right = picked === q.answer;
  const tap = (id: string) => {
    if (kind === 'where') { setPicked(id); return; }
    const next = follow(done, id);
    setDone(next.done); setWrong(next.right ? null : id);
  };
  const mark = (id: string) => {
    if (kind === 'order') return done.includes(id) ? 'right' : wrong === id ? 'wrong' : '';
    return picked === id ? (right ? 'right' : 'wrong') : '';
  };
  return (
    <section className="mission" aria-label="Challenge">
      <h2>Challenge</h2>
      <div className="row" role="radiogroup" aria-label="Which challenge">
        <button type="button" role="radio" aria-checked={kind === 'order'} onClick={() => setKind('order')}>Put in order</button>
        <button type="button" role="radio" aria-checked={kind === 'where'} onClick={() => setKind('where')}>Where?</button>
      </div>
      <p>{kind === 'order' ? 'Tap the places food visits, first to last.' : <><b>{asked + 1} of {QUESTIONS.length}.</b> {q.ask}</>}</p>
      <div className="choices">
        {MIXED.map((id) => (
          <button key={id} type="button" disabled={kind === 'order' ? done.includes(id) : right} data-mark={mark(id)} onClick={() => tap(id)}>
            {kind === 'order' && done.includes(id) ? `${done.indexOf(id) + 1}. ` : ''}{place(id)}
          </button>
        ))}
      </div>
      <p role="status">
        {kind === 'order'
          ? done.length === ORDER.length ? 'Right! That long tube is the alimentary canal.' : wrong ? `Not yet. What comes ${done.length ? `after the ${place(done.at(-1)!).toLowerCase()}` : 'first'}?` : ''
          : picked === null ? '' : right ? `Right. ${q.why}` : 'Not there. Try another place.'}
      </p>
      {kind === 'order' && done.length > 0 && <button type="button" onClick={() => { setDone([]); setWrong(null); }}>Start again</button>}
      {kind === 'where' && right && <button type="button" onClick={() => { setAsked((asked + 1) % QUESTIONS.length); setPicked(null); }}>{asked + 1 === QUESTIONS.length ? 'Start again' : 'Next one'}</button>}
    </section>
  );
}

export function JourneyScreen({ page, webgl }: ScreenProps) {
  const [food, setFood] = useState<Food>('starch');
  const [at, setAt] = useState<number | null>(null);
  const [circle, setCircle] = useState(true);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const station = at === null ? null : STATIONS[at]!;
  const now = at === null ? null : foodAt(food, at);
  const chosen = FOODS.find((f) => f.id === food)!;
  const goTo = (next: number | null) => { setAt(next); setCircle(true); };

  return (
    <Screen page={page}
      caption={station ? `${station.caption} Not to size or time.` : 'A see-through model of real human anatomy: the food path from mouth to anus. Drag to turn it.'}
      stage={webgl ? (
        <div className="work">
          <div className="work-view">
            <Body3D view={station?.id ?? 'whole'} playing={playing} circle={circle} onCloseCircle={() => setCircle(false)} />
          </div>
          <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/villi.webp" alt="Real villi of the small intestine, cut across" /></div>}
      parts={[
        {
          name: 'Journey', body: <>
            <div className="row" role="group" aria-label="Which food to follow">
              {FOODS.map((f) => <button key={f.id} type="button" aria-pressed={food === f.id} onClick={() => setFood(f.id)}>{f.name}</button>)}
            </div>
            <div className="note" aria-live="polite">
              {station && now ? (
                <>
                  <strong>{at! + 1}. {station.name}</strong>
                  <p>{station.text}</p>
                  <p data-testid="food-news"><b>{chosen.name}: {now.short}.</b> {now.news}{food === 'fat' && station.id === 'villi' && <> They first go into lymph, not straight into blood. <Beyond /></>}</p>
                </>
              ) : (
                <><strong>Follow one mouthful</strong><p>Pick a food ({chosen.examples} give {chosen.name.toLowerCase()}), then start at the mouth.</p></>
              )}
            </div>
            <div className="row">
              {at !== null && <button type="button" onClick={() => goTo(at === 0 ? null : at - 1)}>← Back</button>}
              <button type="button" className="primary" onClick={() => goTo(at === null ? 0 : at === STATIONS.length - 1 ? null : at + 1)}>
                {at === null ? 'Start at the mouth' : at === STATIONS.length - 1 ? 'See the whole path' : 'Next stop →'}
              </button>
            </div>
          </>,
        },
        { name: 'Challenge', body: <Challenge /> },
      ]} />
  );
}
