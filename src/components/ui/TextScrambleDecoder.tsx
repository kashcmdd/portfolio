/**
 * Vendored from EasyUI — https://github.com/Surajmaurya1/easyui
 * `src/components/ui/TextScrambleDecoder.tsx`, MIT © 2026 Suraj Maurya.
 * Full licence text: ./LICENSE-easyui.txt
 *
 * Adapted for this site (see DESIGN.md, "The Night Atelier"):
 * - `'use client'` removed; this is a Vite SPA, not a server-component tree.
 * - The emerald decode colour and its green glow are gone. The palette has one
 *   accent (steel) reserved for focus and active states, so decoding is a glyph
 *   change only — no colour to explain, nothing to unlearn.
 * - Reduced motion is read from `MotionPrefProvider`, so the in-app toggle and
 *   the OS setting both stop it, matching the rest of the site. The upstream
 *   copy only watched the media query.
 * - `cn` is the local join helper; see `src/lib/cn.ts` for why it is not clsx
 *   plus tailwind-merge.
 * - The text swap is only layout-stable in a monospace face, because every
 *   glyph advances the same width. Use it on `font-mono` readouts (the 404 path,
 *   status lines) — not on proportional display type.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useMotionPref } from '../MotionPrefProvider';

export interface TextScrambleDecoderProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Final text. Also the accessible label — the churn itself is hidden. */
  text: string;
  characters?: string;
  /** Milliseconds to resolve. Longer reads as deliberate, shorter as a glitch. */
  duration?: number;
  /** Milliseconds to wait before the first frame, for text that fades in. */
  delay?: number;
  trigger?: 'mount' | 'hover' | 'manual';
  replayLabel?: string;
}

const DEFAULT_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_#@$%&';

export const TextScrambleDecoder: React.FC<TextScrambleDecoderProps> = ({
  text,
  characters = DEFAULT_CHARACTERS,
  duration = 800,
  delay = 0,
  trigger = 'mount',
  replayLabel = 'Replay text decode',
  className,
  onMouseEnter,
  ...props
}) => {
  const { reduced } = useMotionPref();
  const [displayText, setDisplayText] = useState(text);
  const [isDecoding, setIsDecoding] = useState(false);
  const frameRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const resolvedRef = useRef<number[]>([]);

  const glyphs = useMemo(() => characters.split(''), [characters]);

  const stop = useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const decode = useCallback(() => {
    stop();
    if (reduced) {
      setDisplayText(text);
      setIsDecoding(false);
      return;
    }

    startRef.current = performance.now() + delay;
    // Each character locks in later than the one before it, so the word settles
    // left to right instead of flickering as a block.
    resolvedRef.current = text.split('').map((char, index) => {
      if (char.trim() === '') return 0;
      return 0.15 + (index / Math.max(text.length - 1, 1)) * 0.7 + Math.random() * 0.08;
    });
    setIsDecoding(true);

    const tick = (now: number) => {
      // Clamped at 0 so the `delay` window reads as decoding, not as a stall.
      const progress = Math.min(Math.max((now - startRef.current) / duration, 0), 1);
      const next = text
        .split('')
        .map((char, index) => {
          if (char === ' ') return char;
          if (progress >= resolvedRef.current[index]) return char;
          const cadence = Math.floor((now + index * 19) / 36);
          return glyphs[(cadence + index * 7) % glyphs.length] || char;
        })
        .join('');

      setDisplayText(next);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayText(text);
        setIsDecoding(false);
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
  }, [delay, duration, glyphs, reduced, stop, text]);

  useEffect(() => {
    setDisplayText(text);
    if (trigger === 'mount') decode();
    return stop;
  }, [decode, stop, text, trigger]);

  const content = (
    <span
      className={cn('inline-block tabular-nums select-none', className)}
      onMouseEnter={(event) => {
        if (trigger === 'hover') decode();
        onMouseEnter?.(event);
      }}
      {...props}
    >
      {/* The settled text is the accessible copy; the churn is decoration, so a
          screen reader only ever gets the string it settles on. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );

  if (trigger !== 'manual') return content;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {content}
      <button
        type="button"
        onClick={decode}
        disabled={isDecoding}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-neutral-500 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC] disabled:opacity-50"
        aria-label={replayLabel}
      >
        <RefreshCw
          className={cn('h-3.5 w-3.5 transition-transform duration-500', isDecoding && 'animate-spin')}
        />
      </button>
    </span>
  );
};
