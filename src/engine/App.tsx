import { useEffect, useMemo, useState } from 'react';
import { LessonContext } from './context';
import { DifferencesScreen } from './screens/DifferencesScreen';
import { useGlide } from './ui/glide';
import type { Icon, Lesson, PageInfo } from './types';

const ICONS: Record<Icon, string> = {
  parts: 'M18 3C9 4 4 9 6 17c8 2 13-4 12-14ZM6 17c2-4 5-7 9-9M5 20l1-3',
  layers: 'M12 3 3 7.500l9 4.500 9-4.500ZM3 12l9 4.500 9-4.500M3 16.500 12 21l9-4.500',
  works: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19',
  microscope: 'M9 3l4 2-4 8-4-2ZM7 15a6 6 0 0 0 11-4M5 21h14M12 18v3',
  compare: 'M3 5h7v14H3ZM14 5h7v14h-7ZM6.500 8v8M16 8v8M19 8v8',
  quiz: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2.500M12 18.500v.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
  differ: 'M4 8h16M4 16h16M16 4 8 20',
};

/** Short names for the phone tab bar where the full word would not fit beside six others. */
const SHORT: Record<string, string> = { Compare: 'Pairs' };
const DIFFERENCES: PageInfo = { id: 'differences', label: 'Differences', short: 'Differ', icon: 'differ', title: 'Tell the difference', goal: 'Learn each difference in points.' };

/** A lesson with "differentiate between" questions gets one more page, after the quiz. */
const whole = (lesson: Lesson): Lesson => (lesson.differences?.length
  ? { ...lesson, pages: [...lesson.pages, DIFFERENCES], screens: { ...lesson.screens, differences: DifferencesScreen } }
  : lesson);

export function App({ lesson: own }: { lesson: Lesson }) {
  const [lesson] = useState(() => whole(own));
  const fromHash = () => lesson.pages.find((p) => `#${p.id}` === window.location.hash)?.id ?? lesson.pages[0]!.id;
  const [tab, setTab] = useState(fromHash);
  const [webgl] = useState(() => !!document.createElement('canvas').getContext('webgl2'));
  const [answers, setAnswers] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const page = lesson.pages.find((p) => p.id === tab) ?? lesson.pages[0]!;
  const Shown = lesson.screens[page.id]!;
  const glide = useGlide<HTMLElement>(lesson.pages.indexOf(page));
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
          <span className="where" aria-hidden="true">{String(lesson.pages.indexOf(page) + 1).padStart(2, '0')} / {String(lesson.pages.length).padStart(2, '0')}</span>
        </header>
        <main>
          <Shown key={page.id} page={page.id} webgl={webgl} />
        </main>
        <nav aria-label="Sections, in order" ref={glide.box} {...glide.leave}>
          {glide.pill}
          {lesson.pages.map((p, i) => (
            <a key={p.id} {...glide.item(i)} href={`#${p.id}`} aria-label={`${i + 1}. ${p.label}`} aria-current={page.id === p.id ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[p.icon]} /></svg>
              <span className="full">{p.label}</span><span className="short" aria-hidden="true">{p.short ?? SHORT[p.label] ?? p.label}</span>
            </a>
          ))}
        </nav>
      </div>
    </LessonContext.Provider>
  );
}
