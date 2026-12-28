'use client';

import type { PointerEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Leans its content towards the mouse. Touch input leaves it flat. */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`);
  };
  const settle = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty('--tilt-x');
    event.currentTarget.style.removeProperty('--tilt-y');
  };

  return (
    <div className={cn('tilt', className)} onPointerMove={lean} onPointerLeave={settle}>
      <div className="tilt-face">{children}</div>
    </div>
  );
}
