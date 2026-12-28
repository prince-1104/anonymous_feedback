'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Three panels, folded like an inland letter, that open as they scroll into view. */
export function FoldingLetter({ panels }: { panels: [ReactNode, ReactNode, ReactNode] }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const letter = ref.current;
    if (!letter || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const { top } = letter.getBoundingClientRect();
      const height = window.innerHeight;
      // Shut at the bottom edge of the screen, flat by the time it reaches the middle.
      const open = Math.min(1, Math.max(0, (height * 0.95 - top) / (height * 0.5)));
      letter.style.setProperty('--fold', (1 - open).toFixed(3));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <ol ref={ref} className="folding-letter">
      {panels.map((panel, index) => (
        <li key={index}>{panel}</li>
      ))}
    </ol>
  );
}
