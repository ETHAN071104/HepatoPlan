import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Presentation,
  Printer,
} from 'lucide-react';
import { SLIDES } from '../data/deckData';
import { EASE_OUT } from './MotionPrimitives';

interface DeckChromeProps {
  index: number;
  dir: 1 | -1;
  total: number;
  isFullscreen: boolean;
  toast: string | null;
  onPrev: () => void;
  onNext: () => void;
  onGoto: (idx: number) => void;
  onToggleOverview: () => void;
  onOpenPresenter: () => void;
  onPrint: () => void;
  onToggleFullscreen: () => void;
}

export function DeckChrome({
  index,
  dir,
  total,
  isFullscreen,
  toast,
  onPrev,
  onNext,
  onGoto,
  onToggleOverview,
  onOpenPresenter,
  onPrint,
  onToggleFullscreen,
}: DeckChromeProps) {
  const [showHint, setShowHint] = useState(true);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
    const id = window.setTimeout(() => setShowHint(false), 4000);
    return () => window.clearTimeout(id);
  }, []);

  const currentSlide = SLIDES[index];
  const progressPct = ((index + 1) / total) * 100;

  return (
    <div className="deck-chrome no-print pointer-events-none fixed inset-0 z-30">
      {/* Top 2px spring progress bar */}
      <div className="fixed inset-x-0 top-0 h-[2px] bg-track">
        <motion.div
          className="h-full bg-accent"
          animate={{ width: `${progressPct}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 32 }}
        />
      </div>

      {/* Right side vertical dot navigation */}
      <nav
        aria-label="Slide navigation"
        className="pointer-events-auto hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 flex-col items-center gap-3"
      >
        {SLIDES.map((s, idx) => {
          const isActive = idx === index;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onGoto(idx)}
              aria-label={`Slide ${s.num}: ${s.label}`}
              aria-current={isActive ? 'step' : undefined}
              className="has-tip group relative flex items-center justify-center p-1 cursor-pointer bg-transparent border-0"
            >
              <motion.span
                className={`block w-1.5 rounded-full transition-colors ${
                  isActive ? 'bg-accent' : 'bg-dot group-hover:bg-muted'
                }`}
                animate={{ height: isActive ? 22 : 6 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              />
              <span className="tip right-6 top-1/2 -translate-y-1/2">
                <span className="text-accent mr-1.5">{s.num}</span>
                {s.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom-left slide counter */}
      <div className="fixed bottom-4 left-5 md:bottom-5 md:left-7 flex items-center gap-2 mono text-[12px] text-muted select-none">
        <span className="relative inline-flex h-[18px] w-[18px] items-center justify-center overflow-hidden text-paper tabular">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={currentSlide.num}
              initial={{ y: 10 * dir, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10 * dir, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              {currentSlide.num}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="text-faint">/</span>
        <span className="tabular">{String(total).padStart(2, '0')}</span>
        <span className="mx-1.5 h-px w-6 bg-rule inline-block" aria-hidden="true" />
        <span className="hidden sm:inline text-muted">{currentSlide.label}</span>
      </div>

      {/* Auto-dismiss keyboard/touch hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.6, ease: EASE_OUT }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 hidden lg:flex items-center rounded-full border border-rule bg-raised/90 px-3.5 py-1.5 mono text-[11px] text-muted backdrop-blur-md"
          >
            {isTouch
              ? 'Swipe to move · tap grid for overview'
              : '← → to move · O overview · P presenter notes'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-right icon toolbar */}
      <div className="pointer-events-auto fixed bottom-4 right-5 md:bottom-5 md:right-7 flex items-center gap-1.5">
        <button
          type="button"
          className="icon-btn has-tip"
          onClick={onPrev}
          disabled={index === 0}
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="tip bottom-11 right-0">Previous ←</span>
        </button>

        <button
          type="button"
          className="icon-btn has-tip"
          onClick={onNext}
          disabled={index === total - 1}
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4" />
          <span className="tip bottom-11 right-0">Next →</span>
        </button>

        <span className="mx-1 h-5 w-px bg-rule" aria-hidden="true" />

        <button
          type="button"
          className="icon-btn has-tip"
          onClick={onToggleOverview}
          aria-label="All slides overview (O)"
        >
          <LayoutGrid className="h-4 w-4" />
          <span className="tip bottom-11 right-0">Overview (O)</span>
        </button>

        <button
          type="button"
          className="icon-btn has-tip"
          onClick={onOpenPresenter}
          aria-label="Presenter notes (P)"
        >
          <Presentation className="h-4 w-4" />
          <span className="tip bottom-11 right-0">Presenter (P)</span>
        </button>

        <button
          type="button"
          className="icon-btn has-tip"
          onClick={onPrint}
          aria-label="Print or save PDF"
        >
          <Printer className="h-4 w-4" />
          <span className="tip bottom-11 right-0">Print / PDF</span>
        </button>

        <button
          type="button"
          className="icon-btn has-tip"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen (F)"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
          <span className="tip bottom-11 right-0">Fullscreen (F)</span>
        </button>
      </div>

      {/* Toast message */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="toast fixed bottom-16 left-1/2 -translate-x-1/2 rounded-lg border border-rule bg-raised px-4 py-2 mono text-[12px] text-paper shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
