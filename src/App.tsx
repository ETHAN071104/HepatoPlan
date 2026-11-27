import React, { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { DeckChrome } from './components/DeckChrome';
import { EASE_OUT, SlideAnimationContext } from './components/MotionPrimitives';
import { OverviewModal } from './components/OverviewModal';
import { PresenterView } from './components/PresenterView';
import { SLIDE_COMPONENTS } from './components/Slides';
import { DECK_CONFIG } from './data/deckData';
import { useDeckNavigation } from './hooks/useDeckNavigation';

interface SlideFrameProps {
  active: boolean;
  dir: 1 | -1;
  isPrint: boolean;
  children: React.ReactNode;
}

function SlideFrame({ active, dir, isPrint, children }: SlideFrameProps) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const prevActiveRef = useRef(active);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (isPrint) {
      el.style.visibility = 'visible';
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }

    if (active) {
      if (!prevActiveRef.current) {
        setRunKey((k) => k + 1);
      }
      el.style.visibility = 'visible';
      const scroller = el.querySelector('.slide-scroll');
      if (scroller) scroller.scrollTop = 0;

      if (reduced) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      } else {
        const controls = animate(
          el,
          { opacity: [0, 1], y: [24 * dir, 0] },
          { duration: 0.4, ease: EASE_OUT }
        );
        prevActiveRef.current = active;
        return () => controls.stop();
      }
    } else if (prevActiveRef.current) {
      if (reduced) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
      } else {
        const controls = animate(
          el,
          { opacity: 0 },
          {
            duration: 0.25,
            ease: 'easeOut',
            onComplete: () => {
              if (ref.current) {
                ref.current.style.visibility = 'hidden';
              }
            },
          }
        );
        prevActiveRef.current = active;
        return () => controls.stop();
      }
    } else {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
    }

    prevActiveRef.current = active;
  }, [active, dir, isPrint, reduced]);

  return (
    <section
      ref={ref}
      data-active={active ? 'true' : 'false'}
      aria-hidden={!active && !isPrint ? true : undefined}
      // @ts-expect-error inert boolean attribute
      inert={!active && !isPrint ? '' : undefined}
      className="slide absolute inset-0 h-full w-full"
      style={{
        zIndex: active ? 2 : 1,
        visibility: active || isPrint ? 'visible' : 'hidden',
      }}
    >
      <SlideAnimationContext.Provider
        value={{ active: active || isPrint, isStatic: isPrint, runKey }}
      >
        {children}
      </SlideAnimationContext.Provider>
    </section>
  );
}

export default function App() {
  const nav = useDeckNavigation();
  const [isPrint, setIsPrint] = useState(false);

  useEffect(() => {
    if (nav.mode === 'deck') {
      document.title = DECK_CONFIG.title;
    }
  }, [nav.mode]);

  useEffect(() => {
    const mql = window.matchMedia('print');
    const onBefore = () => setIsPrint(true);
    const onAfter = () => setIsPrint(false);
    const onChange = (e: MediaQueryListEvent) => setIsPrint(e.matches);

    window.addEventListener('beforeprint', onBefore);
    window.addEventListener('afterprint', onAfter);
    mql.addEventListener?.('change', onChange);
    return () => {
      window.removeEventListener('beforeprint', onBefore);
      window.removeEventListener('afterprint', onAfter);
      mql.removeEventListener?.('change', onChange);
    };
  }, []);

  if (nav.mode === 'presenter') {
    return (
      <PresenterView
        index={nav.index}
        total={nav.total}
        syncPulse={nav.syncPulse}
        onPrev={nav.prevSlide}
        onNext={nav.nextSlide}
      />
    );
  }

  return (
    <>
      <main className="stage fixed inset-0 h-[100dvh] w-full overflow-hidden bg-ink">
        {SLIDE_COMPONENTS.map((SlideComp, idx) => (
          <SlideFrame
            key={idx}
            active={idx === nav.index}
            dir={nav.dir}
            isPrint={isPrint}
          >
            <SlideComp />
          </SlideFrame>
        ))}
      </main>

      <DeckChrome
        index={nav.index}
        dir={nav.dir}
        total={nav.total}
        isFullscreen={nav.isFullscreen}
        toast={nav.toast}
        onPrev={nav.prevSlide}
        onNext={nav.nextSlide}
        onGoto={nav.goto}
        onToggleOverview={() => nav.setOverviewOpen((o) => !o)}
        onOpenPresenter={nav.openPresenter}
        onPrint={nav.printDeck}
        onToggleFullscreen={nav.toggleFullscreen}
      />

      <OverviewModal
        open={nav.overviewOpen}
        currentIndex={nav.index}
        onSelect={nav.goto}
        onClose={() => nav.setOverviewOpen(false)}
      />
    </>
  );
}
