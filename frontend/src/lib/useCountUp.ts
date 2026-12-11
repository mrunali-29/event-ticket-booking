import { useEffect, useState } from 'react';

/** Off when the user asks for less motion, or where that can't be asked. */
const canAnimate = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === false;

/** Runs from 0 up to `target` over `ms`, slowing as it arrives. */
export function useCountUp(target: number, ms = 700): number {
  const [value, setValue] = useState(() => (canAnimate() ? 0 : target));

  useEffect(() => {
    if (!canAnimate()) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = () => {
      const progress = Math.min(1, (performance.now() - start) / ms);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);

  return value;
}
