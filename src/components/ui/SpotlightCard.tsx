/**
 * Vendored from EasyUI — https://github.com/Surajmaurya1/easyui
 * `src/components/ui/SpotlightCard.tsx`, MIT © 2026 Suraj Maurya.
 * Full licence text: ./LICENSE-easyui.txt
 *
 * Adapted for this site (see DESIGN.md, "The Night Atelier"):
 * - `framer-motion` became `motion/react`; this repo already ships `motion`,
 *   and a second animation library would break the first-paint budget.
 * - The default spotlight is bone white at low alpha. The upstream default is
 *   sky blue, and this palette allows exactly one accent (steel) used only as a
 *   state signal, so the card lights up rather than colourises.
 * - The hardcoded `rounded-xl border bg-[#0E0E0E] p-6` is gone. The card is a
 *   surface, not a look: callers pass their own glass, radius and padding, and
 *   nothing here competes with the design system.
 * - Pointer tracking is dropped under a reduced-motion preference.
 * - The root is a `motion.div`, so a caller's `initial` / `whileInView` /
 *   `viewport` / `transition` land on the card itself instead of forcing an
 *   extra wrapper that would animate the contents of a static box.
 */

import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  type HTMLMotionProps,
} from 'motion/react';
import { cn } from '../../lib/cn';
import { useMotionPref } from '../MotionPrefProvider';

export interface SpotlightCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  /** Colour of the light that follows the pointer. Bone at 7% by default. */
  spotlightColor?: string;
  /** Radius of the lit circle, in px. */
  spotlightSize?: number;
  /** Brightness of the 1px edge that tracks the pointer. */
  borderColor?: string;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  spotlightColor = 'rgba(255, 255, 255, 0.07)',
  spotlightSize = 320,
  borderColor = 'rgba(255, 255, 255, 0.16)',
  className,
  onMouseMove,
  onMouseLeave,
  ...props
}) => {
  const { reduced } = useMotionPref();
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  const cardRef = useRef<HTMLDivElement>(null);

  // Park the light off-canvas so it is invisible on touch, on keyboard focus and
  // whenever the pointer has not moved yet.
  const resetOrigin = () => {
    mouseX.set(-1000);
    mouseY.set(-1000);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    // Under reduced motion the card still needs a hover state, but it must not
    // be a light that chases the cursor — `.panel-accent` already lifts it.
    if (!reduced && cardRef.current) {
      const { left, top } = cardRef.current.getBoundingClientRect();
      mouseX.set(event.clientX - left);
      mouseY.set(event.clientY - top);
    }
    onMouseMove?.(event);
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    resetOrigin();
    onMouseLeave?.(event);
  };

  const backgroundGradient = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 80%)`;
  const borderGradient = useMotionTemplate`radial-gradient(220px circle at ${mouseX}px ${mouseY}px, ${borderColor}, transparent 80%)`;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('group relative isolate overflow-hidden', className)}
      {...props}
    >
      {/* The edge is drawn under the fill so the hairline reads as lit from the
          pointer rather than as a second border. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: borderGradient }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: backgroundGradient }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};
