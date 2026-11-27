import React, { createContext, useContext, useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { DECK_CONFIG } from '../data/deckData';

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_DRAW: [number, number, number, number] = [0.65, 0, 0.35, 1];

export interface SlideAnimationContextValue {
  active: boolean;
  isStatic: boolean;
  runKey: number;
}

export const SlideAnimationContext = createContext<SlideAnimationContextValue>({
  active: true,
  isStatic: false,
  runKey: 0,
});

export function useSlideAnimation() {
  const ctx = useContext(SlideAnimationContext);
  const reduced = useReducedMotion();
  const isStatic = ctx.isStatic || Boolean(reduced);
  return {
    active: ctx.active,
    isStatic,
    runKey: ctx.runKey,
  };
}

interface RevealProps {
  children: React.ReactNode;
  i?: number;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({
  children,
  i = 0,
  delay,
  y = 18,
  className = '',
}: RevealProps) {
  const { active, isStatic, runKey } = useSlideAnimation();
  const resolvedDelay = delay ?? 0.12 + i * 0.07;

  if (isStatic) {
    return (
      <div data-reveal="" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      key={runKey}
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration: 0.5,
        ease: EASE_OUT,
        delay: active ? resolvedDelay : 0,
      }}
    >
      {children}
    </motion.div>
  );
}

interface CountUpProps {
  value: string;
  duration?: number;
  delay?: number;
  className?: string;
}

function parseNumericDisplay(raw: string) {
  const match = raw.match(/^([^0-9-]*)(-?[\d,]+(?:\.(\d+))?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, decimalsPart, suffix] = match;
  const target = parseFloat(numStr.replace(/,/g, ''));
  if (Number.isNaN(target)) return null;
  return {
    prefix,
    target,
    decimals: decimalsPart ? decimalsPart.length : 0,
    hasCommas: numStr.includes(','),
    suffix,
  };
}

function formatNumericDisplay(
  val: number,
  decimals: number,
  hasCommas: boolean
): string {
  const fixed = val.toFixed(decimals);
  if (!hasCommas) return fixed;
  const [intPart, decPart] = fixed.split('.');
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
}

export function CountUp({
  value,
  duration = 1.1,
  delay = 0.2,
  className = '',
}: CountUpProps) {
  const { active, isStatic, runKey } = useSlideAnimation();
  const parsed = parseNumericDisplay(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!parsed) {
      setDisplay(value);
      return;
    }

    if (isStatic) {
      setDisplay(value);
      return;
    }

    if (!active) {
      setDisplay(
        `${parsed.prefix}${formatNumericDisplay(0, parsed.decimals, parsed.hasCommas)}${parsed.suffix}`
      );
      return;
    }

    setDisplay(
      `${parsed.prefix}${formatNumericDisplay(0, parsed.decimals, parsed.hasCommas)}${parsed.suffix}`
    );

    const controls = animate(0, parsed.target, {
      duration,
      delay,
      ease: 'easeOut',
      onUpdate: (latest) => {
        setDisplay(
          `${parsed.prefix}${formatNumericDisplay(
            latest,
            parsed.decimals,
            parsed.hasCommas
          )}${parsed.suffix}`
        );
      },
    });

    return () => controls.stop();
  }, [active, isStatic, runKey, value, duration, delay]);

  return (
    <span className={`tabular ${className}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {display}
    </span>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="block h-[10px] w-[10px] bg-accent shrink-0" aria-hidden="true" />
      <span className="font-display text-[20px] leading-none text-paper tracking-[-0.01em]">
        {DECK_CONFIG.company}
      </span>
    </div>
  );
}

export function WindowDeco({ opacity = 0.08 }: { opacity?: number }) {
  const { active, isStatic, runKey } = useSlideAnimation();
  const lines = Array.from({ length: 9 }, (_, s) => s);

  return (
    <div className="window-deco" aria-hidden="true">
      {lines.map((s) => {
        const top = `calc(50% + ${(s - 4) * 48}px)`;
        const style: React.CSSProperties = {
          position: 'absolute',
          left: 0,
          right: 0,
          height: '1px',
          top,
          backgroundColor: `rgb(var(--accent) / ${opacity})`,
        };

        if (isStatic) {
          return <div key={s} style={style} />;
        }

        return (
          <motion.div
            key={`${runKey}-${s}`}
            style={style}
            initial={{ x: 40, opacity: 0 }}
            animate={active ? { x: 0, opacity: 1 } : { x: 40, opacity: 0 }}
            transition={{
              duration: 0.8,
              ease: EASE_OUT,
              delay: active ? 0.1 + s * 0.08 : 0,
            }}
          />
        );
      })}
    </div>
  );
}

interface SlideShellProps {
  num?: string;
  eyebrow?: string;
  topSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  footnote?: string;
  background?: React.ReactNode;
  children: React.ReactNode;
}

export function SlideShell({
  num,
  eyebrow,
  topSlot,
  bottomSlot,
  footnote,
  background,
  children,
}: SlideShellProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      {background}
      <div className="slide-scroll relative z-10 px-5 pb-[76px] pt-6 @3xl:px-[88px] @3xl:pb-[72px] @3xl:pt-14">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
          {/* Top header */}
          <div className="flex items-center justify-between gap-4">
            {topSlot ?? (
              <>
                <p className="eyebrow m-0">
                  <span className="text-accent">{num}</span> — {eyebrow}
                </p>
                <Wordmark />
              </>
            )}
          </div>

          {/* Center body grid */}
          <div className="my-auto py-6 @3xl:py-4">
            <div className="slide-grid">{children}</div>
          </div>

          {/* Bottom slot or footnote */}
          {bottomSlot ??
            (footnote ? (
              <p className="footnote m-0 pt-2">{footnote}</p>
            ) : (
              <div className="h-[15px]" aria-hidden="true" />
            ))}
        </div>
      </div>
    </div>
  );
}
