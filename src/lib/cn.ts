/**
 * Join class names, dropping anything falsy.
 *
 * shadcn ships `cn` as clsx + tailwind-merge, so a caller's `p-8` wins against
 * a component's `p-6`. That is about 3 kB gzip this site does not have: the
 * first-paint budget in `scripts/check-static-output.mjs` is a real assertion,
 * and the vendored components below are written so the caller's classes come
 * last in the string instead of relying on a merge to settle conflicts. Pass
 * `className` last and override by hand.
 */
export const cn = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(' ');
