import { useEffect, useState } from "react";
import { bridge } from "../bridge";
import { calculateWheelPosition } from "../services/positioning";
import type { WheelPosition } from "../services/positioning";

/**
 * Wheel centre inside the overlay page. Recomputed whenever `trigger` changes
 * (e.g. a new active file) and when the viewport is resized.
 */
export function useWheelPosition(trigger?: unknown) {
  const [position, setPosition] = useState<WheelPosition>(() => ({
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }));

  useEffect(() => {
    let cancelled = false;

    async function updatePosition() {
      try {
        const [mouse, fileBounds] = await Promise.all([
          bridge.getMousePosition(),
          bridge.getFileBounds(),
        ]);

        const nextPosition = calculateWheelPosition(mouse, fileBounds, {
          width: window.innerWidth,
          height: window.innerHeight,
        });

        if (!cancelled) {
          setPosition(nextPosition);
        }
      } catch (error) {
        console.error("Failed to calculate wheel position:", error);
      }
    }

    void updatePosition();
    window.addEventListener("resize", updatePosition);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", updatePosition);
    };
  }, [trigger]);

  return position;
}
