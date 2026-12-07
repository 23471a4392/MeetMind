export const BREAKPOINTS = {
  mobileMax: 480,
  tabletMax: 768,
  desktopMin: 1024,
} as const;

export const TOUCH_MIN_TARGET_PX = 36;

export type ViewportTier = 'mobile' | 'tablet' | 'desktop';

export function getViewportBreakpoint(widthPx: number): ViewportTier {
  if (widthPx <= BREAKPOINTS.mobileMax) return 'mobile';
  if (widthPx <= BREAKPOINTS.tabletMax) return 'tablet';
  return 'desktop';
}

export function isCompactViewport(widthPx: number): boolean {
  return widthPx <= BREAKPOINTS.tabletMax;
}
