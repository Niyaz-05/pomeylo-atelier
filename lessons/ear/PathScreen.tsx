import { useEffect, useRef, useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { EarStage } from './EarStage';
import { CHALLENGES, explain, heard, hzText, ORDER, PITCHES, STATIONS, type Setting } from './sound';

export function PathScreen({ page, webgl }: ScreenProps) {
  const [setting, setSetting] = useState<Setting>({ hz: 200, loudness: 'soft', medium: 'air' });
  const [station, setStation] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [done, setDone] = useState<string[]>([]);
  const [order, setOrder] = useState('');
  const audio = useRef<AudioContext | null>(null);
  const can = heard(setting);

  // A sound that is not heard sends nothing along the path.
  useEffect(() => {
    if (!playing || !can) return;
    const timer = setInterval(() => setStation((s) => (s + 1) % STATIONS.length), 2500);
    return () => clearInterval(timer);
  }, [playing, can]);
  useEffect(() => () => { void audio.current?.close(); audio.current = null; }, []);

  const change = (next: Partial<Setting>) => {
    const s = { ...setting, ...next };
    setSetting(s);
    setStation(0);
    setDone((d) => [...new Set([...d, ...CHALLENGES.filter((c) => c.met(s)).map((c) => c.id)])]);
  };
  /* Only ever runs from a tap. */
  const listen = () => {
    const ctx = (audio.current ??= new AudioContext());
    void ctx.resume();
    const tone = ctx.createOscillator(), volume = ctx.createGain(), now = ctx.currentTime;
    tone.frequency.value = setting.hz;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(setting.loudness === 'loud' ? 0.15 : 0.04, now + 0.05);
    volume.gain.linearRampToValueAtTime(0, now + 0.8);
    tone.connect(volume).connect(ctx.destination);
    tone.start(now);
    tone.stop(now + 0.85);
  };
  const reached = can ? station : -1;
  const all = done.length === CHALLENGES.length && order === ORDER.right;

  return (
    <Screen page={page} caption="A teaching model, not a recording. Blue rings: the vibration; yellow beads: nerve signals. Slowed down and much too large."
      stage={webgl ? (
        <div className="work" data-testid="path" data-heard={can}>
          <p className="note" aria-live="polite"><b>{explain(setting)}</b></p>
          <div className="work-view">
            <EarStage frame={reached >= 2 ? 'close' : 'head'} parts={STATIONS.map((s) => s.id)} numbered={[]} chosen={reached < 0 ? null : STATIONS[reached]!.id}
              wave={{ upTo: setting.medium === 'air' ? reached : -1, loud: setting.loudness === 'loud', high: setting.hz >= 1000, shake: can && reached >= 2, playing }} />
            <button type="button" className="play" onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
          </div>
        </div>
      ) : <div className="photo"><img className="fallback" src="/img/eardrum.webp" alt="A real eardrum" /></div>}
      parts={[
        {
          name: 'Sound', body: <>
            <div className="row" role="radiogroup" aria-label="Pitch">
              {PITCHES.map((hz) => <button key={hz} type="button" role="radio" aria-checked={setting.hz === hz} onClick={() => change({ hz })}>{hzText(hz)}</button>)}
            </div>
            <div className="row" role="group" aria-label="Loudness">
              {(['soft', 'loud'] as const).map((l) => <button key={l} type="button" aria-pressed={setting.loudness === l} onClick={() => change({ loudness: l })}>{l === 'soft' ? 'Soft' : 'Loud'}</button>)}
            </div>
            <div className="row" role="group" aria-label="What is around">
              <button type="button" aria-pressed={setting.medium === 'air'} onClick={() => change({ medium: 'air' })}>In air</button>
              <button type="button" aria-pressed={setting.medium === 'vacuum'} onClick={() => change({ medium: 'vacuum' })}>Empty space</button>
            </div>
            <div className="row"><button type="button" onClick={listen} disabled={!can}>{can ? '♪ Hear this tone' : 'Nothing to hear'}</button></div>
          </>,
        },
        {
          name: 'Path', body: <LabelList labels={STATIONS.map((s) => ({ id: s.id, name: s.name, text: s.text }))} chosen={reached < 0 ? null : STATIONS[reached]!.id}
            onChoose={(id) => { setPlaying(false); if (!can) change({ hz: 200, medium: 'air' }); setStation(STATIONS.findIndex((s) => s.id === id)); }} />,
        },
        {
          name: 'Tasks', body: (
            <section className="mission" aria-label="Challenges">
              <h2>Challenges</h2>
              <ul data-testid="found">
                {CHALLENGES.map((c) => <li key={c.id} data-done={done.includes(c.id)}>{done.includes(c.id) ? '✓' : '○'} {c.text}</li>)}
              </ul>
              <p>{ORDER.q}</p>
              <div className="choices">
                {ORDER.options.map((o) => <button key={o} type="button" data-mark={order === o ? (o === ORDER.right ? 'right' : 'wrong') : ''} onClick={() => setOrder(o)}>{order === o ? (o === ORDER.right ? '✓ ' : '✗ ') : ''}{o}</button>)}
              </div>
              {all && <p role="status"><b>All done.</b></p>}
            </section>
          ),
        },
      ]} />
  );
}
