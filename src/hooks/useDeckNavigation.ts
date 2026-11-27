import { useCallback, useEffect, useRef, useState } from 'react';
import { SLIDES } from '../data/deckData';

const TOTAL = SLIDES.length;
const STORAGE_KEY = 'deck:index';
const CHANNEL_NAME = 'deck-sync';

function parseHash(): { mode: 'deck' | 'presenter'; index: number } {
  const hash = window.location.hash;
  if (hash === '#/presenter') {
    const saved = Number(localStorage.getItem(STORAGE_KEY) ?? '0');
    const clamped = Number.isFinite(saved)
      ? Math.max(0, Math.min(TOTAL - 1, Math.floor(saved)))
      : 0;
    return { mode: 'presenter', index: clamped };
  }
  const match = hash.match(/^#\/(\d+)$/);
  if (match) {
    const num = Number(match[1]);
    if (num >= 1 && num <= TOTAL) {
      return { mode: 'deck', index: num - 1 };
    }
  }
  return { mode: 'deck', index: 0 };
}

function canScrollInDirection(el: Element | null, deltaY: number): boolean {
  if (!el) return false;
  if (deltaY > 0) {
    return el.scrollTop + el.clientHeight < el.scrollHeight - 2;
  }
  if (deltaY < 0) {
    return el.scrollTop > 2;
  }
  return false;
}

export function useDeckNavigation() {
  const initial = parseHash();
  const [mode, setMode] = useState<'deck' | 'presenter'>(initial.mode);
  const [index, setIndex] = useState<number>(initial.index);
  const [dir, setDir] = useState<1 | -1>(1);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [syncPulse, setSyncPulse] = useState(false);

  const senderIdRef = useRef(`tab-${Math.random().toString(36).slice(2)}`);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const wheelSumRef = useRef(0);
  const wheelCooldownRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const indexRef = useRef(index);
  indexRef.current = index;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const triggerSyncPulse = useCallback(() => {
    setSyncPulse(true);
    window.setTimeout(() => setSyncPulse(false), 3000);
  }, []);

  const applyIndex = useCallback(
    (nextRaw: number, broadcast = true) => {
      const next = Math.max(0, Math.min(TOTAL - 1, nextRaw));
      if (next === indexRef.current) return;
      setDir(next > indexRef.current ? 1 : -1);
      setIndex(next);

      if (mode === 'deck') {
        const targetHash = `#/${next + 1}`;
        if (window.location.hash !== targetHash) {
          window.history.replaceState(null, '', targetHash);
        }
      }

      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }

      if (broadcast) {
        channelRef.current?.postMessage({
          type: 'goto',
          index: next,
          sender: senderIdRef.current,
        });
      }
    },
    [mode]
  );

  const nextSlide = useCallback(() => applyIndex(indexRef.current + 1), [applyIndex]);
  const prevSlide = useCallback(() => applyIndex(indexRef.current - 1), [applyIndex]);

  // Normalize initial invalid/empty hash
  useEffect(() => {
    if (mode === 'deck') {
      const expected = `#/${index + 1}`;
      if (window.location.hash !== expected) {
        window.history.replaceState(null, '', expected);
      }
    }
  }, []);

  // Listen to hashchange
  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash();
      setMode(parsed.mode);
      if (parsed.mode === 'deck') {
        applyIndex(parsed.index, true);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [applyIndex]);

  // BroadcastChannel + storage fallback cross-tab sync
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        const data = ev.data;
        if (data?.type === 'goto' && data.sender !== senderIdRef.current) {
          applyIndex(Number(data.index), false);
          triggerSyncPulse();
        }
      };
      return () => {
        ch.close();
        channelRef.current = null;
      };
    }

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue != null) {
        applyIndex(Number(ev.newValue), false);
        triggerSyncPulse();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [applyIndex, triggerSyncPulse]);

  const openPresenter = useCallback(() => {
    const url = `${window.location.origin}${window.location.pathname}#/presenter`;
    const popup = window.open(url, 'deck-presenter', 'width=1280,height=800');
    if (!popup) {
      showToast('Pop-up blocked — allow pop-ups or open #/presenter');
    }
  }, [showToast]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (overviewOpen) {
          e.preventDefault();
          setOverviewOpen(false);
        } else if (mode === 'deck') {
          e.preventDefault();
          setOverviewOpen(true);
        }
        return;
      }

      if ((e.key === 'o' || e.key === 'O') && mode === 'deck') {
        e.preventDefault();
        setOverviewOpen((o) => !o);
        return;
      }

      if (overviewOpen) return;

      if ((e.key === 'p' || e.key === 'P') && mode === 'deck') {
        e.preventDefault();
        openPresenter();
        return;
      }

      if ((e.key === 'f' || e.key === 'F') && mode === 'deck') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      const isButtonFocused = target?.tagName === 'BUTTON' || target?.tagName === 'A';

      if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowDown' ||
        e.key === 'PageDown' ||
        (e.key === ' ' && !e.shiftKey && !isButtonFocused) ||
        (e.key === 'Enter' && !isButtonFocused)
      ) {
        e.preventDefault();
        nextSlide();
      } else if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageUp' ||
        (e.key === ' ' && e.shiftKey && !isButtonFocused)
      ) {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'Home') {
        e.preventDefault();
        applyIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        applyIndex(TOTAL - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, overviewOpen, nextSlide, prevSlide, applyIndex, openPresenter, toggleFullscreen]);

  // Wheel & touch navigation (deck mode only)
  useEffect(() => {
    if (mode !== 'deck' || overviewOpen) return;

    const onWheel = (e: WheelEvent) => {
      const mult = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dy = e.deltaY * mult;
      const activeScroll = document.querySelector(
        '.slide[data-active="true"] .slide-scroll'
      );

      if (canScrollInDirection(activeScroll, dy)) {
        wheelSumRef.current = 0;
        return;
      }

      const now = Date.now();
      if (now < wheelCooldownRef.current) return;

      wheelSumRef.current += dy;
      if (Math.abs(wheelSumRef.current) >= 60) {
        if (wheelSumRef.current > 0) nextSlide();
        else prevSlide();
        wheelSumRef.current = 0;
        wheelCooldownRef.current = now + 900;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      const start = touchStartRef.current;
      const t = e.changedTouches[0];
      touchStartRef.current = null;
      if (!start || !t) return;

      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return;

      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx < 0) nextSlide();
        else prevSlide();
      } else {
        const activeScroll = document.querySelector(
          '.slide[data-active="true"] .slide-scroll'
        );
        if (!canScrollInDirection(activeScroll, -dy)) {
          if (dy < 0) nextSlide();
          else prevSlide();
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [mode, overviewOpen, nextSlide, prevSlide]);

  return {
    mode,
    index,
    dir,
    total: TOTAL,
    overviewOpen,
    setOverviewOpen,
    isFullscreen,
    toast,
    syncPulse,
    goto: (idx: number) => applyIndex(idx, true),
    nextSlide,
    prevSlide,
    openPresenter,
    toggleFullscreen,
    printDeck: () => window.print(),
  };
}
