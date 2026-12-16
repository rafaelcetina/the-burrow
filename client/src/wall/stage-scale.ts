/**
 * Fit the kitchen wall's fixed 1920×1080 stage into the visible window.
 *
 * CSS transform (not `zoom`) scales the stage: Chromium hit-testing follows
 * transforms, and the wall's pane fitters already divide getBoundingClientRect
 * by the stage's transform scale. A wrapper with overflow:clip keeps the
 * unscaled layout box from growing the mobile layout viewport.
 *
 * Prefer the visual viewport over window.innerWidth. On Android Chrome a
 * 1920-wide absolute stage expands the layout viewport, so innerWidth reports
 * something larger than what the finger actually sees; scaling from that
 * leaves the board clipped on every side.
 */
import { WALL_H, WALL_W } from './contract.ts';

export type WallViewportSize = { width: number; height: number };

/** Visible CSS px the stage may fill. */
export function wallViewportSize(win: Window = window): WallViewportSize {
  const vv = win.visualViewport;
  if (vv && vv.width > 0 && vv.height > 0) {
    return { width: vv.width, height: vv.height };
  }
  const doc = win.document?.documentElement;
  const width = doc?.clientWidth || win.innerWidth;
  const height = doc?.clientHeight || win.innerHeight;
  return { width, height };
}

/** Contain-scale for the 1920×1080 stage: 1 on a native wall, under 1 on a smaller screen. */
export function stageScale(win: Window = window): number {
  const { width, height } = wallViewportSize(win);
  return Math.min(width / WALL_W, height / WALL_H) || 1;
}

/** Recompute when the window or the visual viewport changes size (resize, rotate, browser chrome). */
export function watchWallViewport(onFit: () => void, win: Window = window): () => void {
  win.addEventListener('resize', onFit);
  win.addEventListener('orientationchange', onFit);
  const vv = win.visualViewport;
  vv?.addEventListener('resize', onFit);
  vv?.addEventListener('scroll', onFit);
  return () => {
    win.removeEventListener('resize', onFit);
    win.removeEventListener('orientationchange', onFit);
    vv?.removeEventListener('resize', onFit);
    vv?.removeEventListener('scroll', onFit);
  };
}
