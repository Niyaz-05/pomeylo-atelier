import { useEffect, useMemo, useRef, useState } from 'react';
import { LessonContext } from './context';
import type { Icon, Lesson } from './types';

const ICONS: Record<Icon, string> = {
  parts: 'M18 3C9 4 4 9 6 17c8 2 13-4 12-14ZM6 17c2-4 5-7 9-9M5 20l1-3',
  layers: 'M12 3 3 7.500l9 4.500 9-4.500ZM3 12l9 4.500 9-4.500M3 16.500 12 21l9-4.500',
  works: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19',
  microscope: 'M9 3l4 2-4 8-4-2ZM7 15a6 6 0 0 0 11-4M5 21h14M12 18v3',
  compare: 'M3 5h7v14H3ZM14 5h7v14h-7ZM6.500 8v8M16 8v8M19 8v8',
  quiz: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2.500M12 18.500v.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
};

export function App({ lesson }: { lesson: Lesson }) {
  const fromHash = () => lesson.pages.find((p) => `#${p.id}` === window.location.hash)?.id ?? lesson.pages[0]!.id;
  const [tab, setTab] = useState(fromHash);
  const [webgl] = useState(() => !!document.createElement('canvas').getContext('webgl2'));
  const [answers, setAnswers] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const credits = useRef<HTMLDialogElement>(null);
  const page = lesson.pages.find((p) => p.id === tab) ?? lesson.pages[0]!;
  const Shown = lesson.screens[page.id]!;
  const shared = useMemo(() => ({ lesson, quiz: { at, setAt, answers, setAnswers } }), [lesson, at, answers]);
  useEffect(() => {
    const change = () => setTab(fromHash());
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  });
  useEffect(() => { document.title = `${page.title} — pomeylo Atelier`; }, [page]);
  return (
    <LessonContext.Provider value={shared}>
      <div className="app" data-ready="true" data-tab={page.id}>
        <header>
          <img src="/brand/logo-mark.png" alt="pomeylo" width="76" height="18" />
          <h1>{page.title}</h1>
          <button type="button" onClick={() => credits.current?.showModal()}>Picture credits</button>
        </header>
        <main>
          <Shown key={page.id} page={page.id} webgl={webgl} />
        </main>
        <nav aria-label="Sections, in order">
          {lesson.pages.map((p, i) => (
            <a key={p.id} href={`#${p.id}`} aria-label={`${i + 1}. ${p.label}`} aria-current={page.id === p.id ? 'page' : undefined}>
              <span className="step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[p.icon]} /></svg><b>{i + 1}</b></span>
              <span className="full">{p.label}</span><span className="short" aria-hidden="true">{p.short ?? p.label}</span>
            </a>
          ))}
        </nav>
        <dialog ref={credits} aria-labelledby="credits-title">
          <h2 id="credits-title">Picture credits</h2>
          <ul>{lesson.credits.map((c) => <li key={c.id}><a href={c.url} target="_blank" rel="noreferrer">{c.what}</a><span>{c.by} · {c.licence}</span></li>)}</ul>
          <form method="dialog"><button type="submit">Close</button></form>
        </dialog>
      </div>
    </LessonContext.Provider>
  );
}
