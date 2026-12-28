'use client';

import { useEffect, useRef } from 'react';
import type { PostboxScene } from '@/lib/postboxScene';

type PostboxProps = {
  /** Moves the box right by this fraction of the width on large screens. */
  shift?: number;
  /** Each increase sends one letter into the slot. Leave out to have letters post themselves. */
  posted?: number;
  className?: string;
};

export function Postbox({ shift = 0, posted, className }: PostboxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const idlePosts = posted === undefined;
  const sceneRef = useRef<PostboxScene | null>(null);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      const [{ createPostboxScene }] = await Promise.all([
        import('@/lib/postboxScene'),
        document.fonts.ready,
      ]);
      if (cancelled || !containerRef.current) return;
      sceneRef.current = createPostboxScene(containerRef.current, { shift, idlePosts });
    };
    // Without WebGL the page still reads fine, so the scene is simply left out.
    start().catch((error) => console.warn('3D postbox unavailable', error));
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [shift, idlePosts]);

  useEffect(() => {
    if (posted) sceneRef.current?.post();
  }, [posted]);

  return <div ref={containerRef} aria-hidden="true" className={className} />;
}
