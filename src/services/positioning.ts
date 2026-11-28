import type { FileBounds, ScreenPosition } from "../types";

export interface WheelPosition {
  x: number;
  y: number;
}

interface ViewportSize {
  width: number;
  height: number;
}

const WHEEL_SIZE = 320;
const EDGE_PADDING = 20;

/**
 * Where the wheel centre sits inside the overlay page (CSS px).
 *
 * The native overlay window is already centred on the selected file (or the
 * cursor) and kept inside the monitor work area by `position_overlay` (Rust),
 * so inside the page the wheel belongs at the viewport centre. The mouse and
 * file-bounds arguments are kept so the existing call signature is unchanged
 * (and so exact icon bounds can be used later without touching callers).
 * The result is still clamped so the wheel can never leave the viewport.
 */
export function calculateWheelPosition(
  _mouse: ScreenPosition,
  _fileBounds: FileBounds | null,
  viewport: ViewportSize,
): WheelPosition {
  const half = WHEEL_SIZE / 2;
  const centerX = viewport.width / 2;
  const centerY = viewport.height / 2;

  const minX = Math.min(half + EDGE_PADDING, centerX);
  const maxX = Math.max(viewport.width - half - EDGE_PADDING, centerX);
  const minY = Math.min(half + EDGE_PADDING, centerY);
  const maxY = Math.max(viewport.height - half - EDGE_PADDING, centerY);

  return {
    x: Math.max(minX, Math.min(centerX, maxX)),
    y: Math.max(minY, Math.min(centerY, maxY)),
  };
}
