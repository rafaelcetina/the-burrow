/**
 * The kitchen wall's contain-scale: fit 1920×1080 into the visible viewport,
 * never trusting layout-expanded innerWidth on mobile Chrome.
 */
import { describe, expect, test } from 'bun:test';
import { WALL_H, WALL_W } from '../client/src/wall/contract.ts';
import { stageScale, wallViewportSize, watchWallViewport } from '../client/src/wall/stage-scale.ts';

function fakeWindow(opts: {
  innerWidth: number;
  innerHeight: number;
  clientWidth?: number;
  clientHeight?: number;
  visual?: { width: number; height: number } | null;
}): Window {
  const listeners = new Map<string, Set<() => void>>();
  const vvListeners = new Map<string, Set<() => void>>();
  const vv = opts.visual
    ? {
        width: opts.visual.width,
        height: opts.visual.height,
        addEventListener: (name: string, fn: () => void) => {
          if (!vvListeners.has(name)) vvListeners.set(name, new Set());
          vvListeners.get(name)!.add(fn);
        },
        removeEventListener: (name: string, fn: () => void) => {
          vvListeners.get(name)?.delete(fn);
        },
      }
    : null;
  return {
    innerWidth: opts.innerWidth,
    innerHeight: opts.innerHeight,
    visualViewport: vv,
    document: {
      documentElement: {
        clientWidth: opts.clientWidth ?? opts.innerWidth,
        clientHeight: opts.clientHeight ?? opts.innerHeight,
      },
    },
    addEventListener: (name: string, fn: () => void) => {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name)!.add(fn);
    },
    removeEventListener: (name: string, fn: () => void) => {
      listeners.get(name)?.delete(fn);
    },
    __listeners: listeners,
    __vvListeners: vvListeners,
  } as unknown as Window;
}

describe('wall stage scale: fit the 1920×1080 board to the visible window', () => {
  test('native 1920×1080 stays at scale 1', () => {
    const win = fakeWindow({ innerWidth: 1920, innerHeight: 1080 });
    expect(stageScale(win)).toBe(1);
  });

  test('a 1280×800 tablet (16:10) contain-scales to the shorter side', () => {
    const win = fakeWindow({ innerWidth: 1280, innerHeight: 800 });
    expect(stageScale(win)).toBe(Math.min(1280 / WALL_W, 800 / WALL_H));
    expect(stageScale(win) * WALL_W).toBeLessThanOrEqual(1280);
    expect(stageScale(win) * WALL_H).toBeLessThanOrEqual(800);
  });

  test('Android Chrome: layout innerWidth grows, visual viewport is what the scale uses', () => {
    // Reproduces the tablet PWA failure: a 1920 stage expands layout to ~1600 while
    // the finger still sees 1280×800; scaling from innerWidth left the dock clipped.
    const win = fakeWindow({
      innerWidth: 1600,
      innerHeight: 1000,
      clientWidth: 1280,
      clientHeight: 800,
      visual: { width: 1280, height: 800 },
    });
    expect(wallViewportSize(win)).toEqual({ width: 1280, height: 800 });
    expect(stageScale(win)).toBe(Math.min(1280 / WALL_W, 800 / WALL_H));
    expect(stageScale(win)).toBeLessThan(1600 / WALL_W);
  });

  test('without visualViewport, clientWidth beats an inflated innerWidth', () => {
    const win = fakeWindow({
      innerWidth: 1920,
      innerHeight: 1080,
      clientWidth: 1340,
      clientHeight: 800,
      visual: null,
    });
    expect(wallViewportSize(win)).toEqual({ width: 1340, height: 800 });
    expect(stageScale(win)).toBe(Math.min(1340 / WALL_W, 800 / WALL_H));
  });

  test('watchWallViewport listens to window and visualViewport, and unsubscribes', () => {
    const win = fakeWindow({
      innerWidth: 1280,
      innerHeight: 800,
      visual: { width: 1280, height: 800 },
    }) as Window & { __listeners: Map<string, Set<() => void>>; __vvListeners: Map<string, Set<() => void>> };
    let calls = 0;
    const stop = watchWallViewport(() => { calls += 1; }, win);
    expect(win.__listeners.get('resize')?.size).toBe(1);
    expect(win.__listeners.get('orientationchange')?.size).toBe(1);
    expect(win.__vvListeners.get('resize')?.size).toBe(1);
    expect(win.__vvListeners.get('scroll')?.size).toBe(1);
    stop();
    expect(win.__listeners.get('resize')?.size).toBe(0);
    expect(win.__vvListeners.get('resize')?.size).toBe(0);
    expect(calls).toBe(0);
  });
});
