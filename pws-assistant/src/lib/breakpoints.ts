/**
 * Global responsive breakpoints.
 *
 * Every responsive feature inside PWS should use
 * these constants instead of hardcoded values.
 */

export const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
  desktop: 1280,
} as const;

export type Breakpoint =
  | "mobile"
  | "tablet"
  | "desktop";