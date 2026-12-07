/**
 * hefson's switcher: one black pill behind the chosen item. When the choice changes it glides across to
 * the new one; hovering does not move it.
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

export function useGlide<T extends HTMLElement>(active: number) {
  const box = useRef<T>(null);
  const [place, setPlace] = useState<CSSProperties>({ opacity: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const item = el.querySelectorAll<HTMLElement>('[data-glide]')[active];
      if (!item) return setPlace({ opacity: 0 });
      setPlace({ width: item.offsetWidth, height: item.offsetHeight, transform: `translate(${item.offsetLeft}px, ${item.offsetTop}px)` });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);
  return {
    box,
    item: (i: number) => ({ 'data-glide': '', 'data-lit': active === i }),
    leave: {},
    pill: <span className="glide" aria-hidden="true" style={place} />,
  };
}
