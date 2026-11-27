import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { DECK_CONFIG, SLIDES } from '../data/deckData';
import { SlideThumbnail } from './SlideThumbnail';

interface PresenterViewProps {
  index: number;
  total: number;
  syncPulse: boolean;
  onPrev: () => void;
  onNext: () => void;
}

function formatMMSS(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatSingleMin(sec: number) {
  const m = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function PresenterView({
  index,
  total,
  syncPulse,
  onPrev,
  onNext,
}: PresenterViewProps) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [noteSize, setNoteSize] = useState(22);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  );
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    document.title = DECK_CONFIG.presenterTitle;
  }, []);

  // Clock ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-start timer on first slide navigation
  useEffect(() => {
    if (!hasNavigated) {
      setHasNavigated(true);
      return;
    }
    setRunning(true);
  }, [index]);

  // Timer interval
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Presenter-specific keyboard shortcuts (T = Play/Pause, R = Reset)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setRunning((r) => !r);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setRunning(false);
        setElapsed(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentSlide = SLIDES[index];
  const isOvertime = elapsed > DECK_CONFIG.targetTotalSeconds;
  const pct = Math.min(100, (elapsed / DECK_CONFIG.targetTotalSeconds) * 100);

  return (
    <div className="presenter presenter-grid">
      {/* Top Bar */}
      <header className="presenter-top flex items-center justify-between gap-4 border-b border-rule pb-3">
        <h1 className="m-0 font-display text-[22px] font-normal text-paper">
          {DECK_CONFIG.presenterTitle}
        </h1>
        <div className="mono text-[13px] text-muted tabular">
          <span className="text-paper">{currentSlide.num}</span> /{' '}
          {String(total).padStart(2, '0')} · {currentSlide.label}
        </div>
        <div className="flex items-center gap-3 mono text-[13px] text-muted tabular">
          <span
            title="Live deck sync"
            className="h-2 w-2 rounded-full bg-accent transition-opacity duration-500"
            style={{ opacity: syncPulse ? 1 : 0.12 }}
          />
          <span>{clock}</span>
        </div>
      </header>

      {/* Current slide */}
      <section className="presenter-cur flex flex-col gap-2">
        <div className="eyebrow">NOW</div>
        <div className="fit-box">
          <div className="thumb-fit rounded-lg outline outline-2 outline-offset-2 outline-accent">
            <SlideThumbnail index={index} />
          </div>
        </div>
      </section>

      {/* Next slide */}
      <section className="presenter-next flex flex-col gap-2">
        <div className="eyebrow">NEXT</div>
        <div className="fit-box">
          {index + 1 < total ? (
            <div className="thumb-fit">
              <SlideThumbnail index={index + 1} />
            </div>
          ) : (
            <div className="thumb-fit aspect-video rounded-lg border border-rule bg-surface flex items-center justify-center mono text-[13px] text-faint">
              End of deck
            </div>
          )}
        </div>
      </section>

      {/* Timer card */}
      <section className="presenter-timer rounded-xl border border-rule bg-surface p-5 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <div className="flex items-baseline gap-3">
            <span
              className={`font-display text-[64px] leading-none tabular ${
                isOvertime ? 'text-overtime' : 'text-paper'
              }`}
            >
              {formatMMSS(elapsed)}
            </span>
            <span className="mono text-[13px] text-muted tabular">
              of {formatMMSS(DECK_CONFIG.targetTotalSeconds)}
            </span>
          </div>
          <span className="rounded-full border border-rule bg-raised px-3 py-1 mono text-[11px] text-muted tabular">
            This slide ~ {formatSingleMin(currentSlide.targetSeconds)}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-track">
          <div
            className={`h-full transition-all duration-300 ${
              isOvertime ? 'bg-overtime' : 'bg-accent'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="icon-btn"
              aria-label={running ? 'Pause timer (T)' : 'Start timer (T)'}
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsed(0);
              }}
              className="icon-btn"
              aria-label="Reset timer (R)"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={index === 0}
              className="icon-btn"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={index === total - 1}
              className="icon-btn"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Speaker notes */}
      <section className="presenter-notes flex flex-col rounded-xl border border-rule bg-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-rule px-5 py-3">
          <span className="eyebrow">Speaker notes</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNoteSize((s) => Math.max(16, s - 2))}
              className="rounded border border-rule bg-raised px-2.5 py-1 mono text-[12px] text-muted hover:text-paper cursor-pointer"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => setNoteSize((s) => Math.min(32, s + 2))}
              className="rounded border border-rule bg-raised px-2.5 py-1 mono text-[12px] text-muted hover:text-paper cursor-pointer"
            >
              A+
            </button>
          </div>
        </div>
        <div
          className="flex-1 overflow-y-auto px-5 py-4 space-y-3 text-paper/90 leading-[1.55]"
          style={{ fontSize: `${noteSize}px` }}
        >
          {currentSlide.notes.map((line, i) => (
            <p key={i} className="m-0">
              {line}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
