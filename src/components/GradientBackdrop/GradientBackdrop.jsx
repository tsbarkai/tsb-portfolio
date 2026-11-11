import { useEffect, useRef } from 'react';

import './gradient-backdrop.styles.css';

export const GradientBackdrop = () => {
  const panelRef = useRef(null);
  const blobRef = useRef(null);

  useEffect(() => {
    const panel = panelRef.current;
    const blob = blobRef.current;

    if (!panel || !blob) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let frame = null;
    let pending = null;

    const follow = () => {
      frame = null;

      const point = pending;

      pending = null;
      if (!point) return;

      // Coordinates are relative to the panel, which is inset from the
      // viewport by --tsb-panel-inset.
      const { left, top } = panel.getBoundingClientRect();

      blob.animate(
        { left: `${point.x - left}px`, top: `${point.y - top}px` },
        { duration: 3000, fill: 'forwards' },
      );
    };

    const handlePointerMove = ({ clientX, clientY }) => {
      pending = { x: clientX, y: clientY };

      // Cap it at one animation per frame so pointer bursts can't pile up.
      if (frame === null) frame = window.requestAnimationFrame(follow);
    };

    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className='backdrop' aria-hidden='true'>
      <div className='backdrop-panel' ref={panelRef}>
        <div className='backdrop-blob' ref={blobRef} />
        <div className='backdrop-blur' />
      </div>
    </div>
  );
};
