import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLesson } from '../context';
import type { Label } from '../types';
import { useGlide } from './glide';

const PHONE = '(max-width: 600px) and (max-aspect-ratio: 1/1)';

/** True on a phone held upright. */
export function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const m = window.matchMedia(PHONE);
    const change = () => setPhone(m.matches);
    m.addEventListener('change', change);
    return () => m.removeEventListener('change', change);
  }, []);
  return phone;
}

export interface Part { name: string; body: ReactNode }

/**
 * Every screen is a picture (the stage) with a panel beside it, or below it on a phone. A phone shows
 * one part of the panel at a time, chosen with small tabs, so that nothing has to be scrolled to.
 */
export function Screen({ page, stage, caption, top, parts }: { page: string; stage: ReactNode; caption?: ReactNode; top?: ReactNode; parts: Part[] }) {
  const { pages } = useLesson().lesson;
  const at = pages.findIndex((p) => p.id === page);
  const next = pages[at + 1];
  const phone = usePhone();
  const [part, setPart] = useState(0);
  const shown = Math.min(part, parts.length - 1);
  const glide = useGlide<HTMLDivElement>(shown);
  return (
    <div className="screen" data-page={page}>
      <div className="stage">
        <div className="view">{stage}</div>
        {caption && <p className="caption">{caption}</p>}
      </div>
      <aside className="panel">
        <p className="goal"><b>Goal</b> {pages[at]!.goal}</p>
        {top}
        {phone ? (
          <>
            {parts.length > 1 && (
              <div className="parts" role="group" aria-label="Show" ref={glide.box} {...glide.leave}>
                {glide.pill}
                {parts.map((p, i) => <button key={p.name} {...glide.item(i)} type="button" data-part={p.name} aria-pressed={shown === i} onClick={() => setPart(i)}>{p.name}</button>)}
              </div>
            )}
            {parts[shown]!.body}
          </>
        ) : parts.map((p) => <div key={p.name} className="group">{p.body}</div>)}
        {next && !phone && <a className="next" href={`#${next.id}`}>Next: {at + 2}. {next.label} →</a>}
      </aside>
    </div>
  );
}

export const Beyond = () => <em className="beyond">Beyond the book</em>;

/** `numbers` gives each name the number it carries on the picture, when that is not simply its place in the list. */
export function LabelList({ labels, numbers, chosen, onChoose }: { labels: Omit<Label, 'at'>[]; numbers?: number[]; chosen: string | null; onChoose: (id: string) => void }) {
  const l = labels.find((x) => x.id === chosen);
  return (
    <>
      <div className="note" aria-live="polite">
        {l ? <><strong>{l.name}</strong>{l.beyond && <Beyond />}<p>{l.text}</p></> : <p>Tap a number on the picture, or a name below.</p>}
      </div>
      <ol className="names">
        {labels.map((x, i) => (
          <li key={x.id}><button type="button" aria-pressed={chosen === x.id} onClick={() => onChoose(x.id)}><i>{numbers?.[i] ?? i + 1}</i><span>{x.name}{x.beyond && <b className="star" title="Beyond the book"> *</b>}</span></button></li>
        ))}
      </ol>
      {labels.some((x) => x.beyond) && <p className="small stars">* Beyond the book</p>}
    </>
  );
}

/** The size of an element, kept up to date. */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}
