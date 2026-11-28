/**
 * Single source of truth for wheel dimensions (CSS px = logical px).
 * KEEP IN SYNC with src-tauri/src/native.rs (WINDOW_LOGICAL_SIZE, WHEEL_HOLE_RADIUS_CSS,
 * wheel_size_css) and tauri.conf.json (window width/height).
 */
export const WINDOW_SIZE = 380;

/** Radius of the transparent opening. Fits a 48 px icon with ~10 px margin. */
export const HOLE_RADIUS = 34;

/** Wheel outer diameter in CSS px: ~250 physical px, bounded for legibility. */
export function wheelSize(dpr: number = window.devicePixelRatio || 1): number {
  return Math.round(Math.min(244, Math.max(208, 250 / dpr)));
}
