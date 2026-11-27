import React, { useEffect, useRef, useState } from 'react';
import { SlideAnimationContext } from './MotionPrimitives';
import { SLIDE_COMPONENTS } from './Slides';

interface SlideThumbnailProps {
  index: number;
  className?: string;
}

export function SlideThumbnail({ index, className = '' }: SlideThumbnailProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.2);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) {
        setScale(el.clientWidth / 1600);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const SlideComp = SLIDE_COMPONENTS[index];
  if (!SlideComp) return null;

  return (
    <div
      ref={hostRef}
      className={`relative aspect-video w-full overflow-hidden rounded-lg border border-rule bg-ink ${className}`}
    >
      <div
        // @ts-expect-error inert boolean attribute
        inert=""
        aria-hidden="true"
        className="slide pointer-events-none absolute left-0 top-0 h-[900px] w-[1600px] origin-top-left"
        style={{ transform: `scale(${scale})` }}
      >
        <SlideAnimationContext.Provider value={{ active: true, isStatic: true, runKey: 0 }}>
          <SlideComp />
        </SlideAnimationContext.Provider>
      </div>
    </div>
  );
}
