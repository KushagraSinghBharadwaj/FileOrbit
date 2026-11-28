import { useEffect, useRef } from "react";
import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import type { FormatOption } from "../../config/formats";
import { formatAccent } from "../../config/formatTheme";
import { HOLE_RADIUS, wheelSize } from "../../config/wheelGeometry";
import type { FileInfo } from "../../types";

interface RadialWheelProps {
  file: FileInfo;
  formats: FormatOption[];
  selectedFormat: string | null;
  onSelectFormat: (format: FormatOption) => void;
  /** Retained for API compatibility; controls live in the notice dock (App.tsx). */
  centerExtra?: ReactNode;
  status?: "idle" | "processing" | "success" | "error";
}

/* 700-unit design space; the wheel is scaled to `wheelSize()` CSS px. (Geometry unchanged.) */
const CENTER = 350;
const OUTER_RADIUS = 310;
const SPACE = 700;
const BOX_PAD = 12;
const LIFT_SHIFT_PX = 3.2; // outward travel of a hovered segment

function polar(radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
}

function sectorPath(start: number, end: number, outer: number, inner: number) {
  const outerStart = polar(outer, start);
  const outerEnd = polar(outer, end);
  const innerEnd = polar(inner, end);
  const innerStart = polar(inner, start);
  const largeArc = end - start > 180 ? 1 : 0;

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outer} ${outer} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${inner} ${inner} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
}

function arcPath(radius: number, start: number, end: number) {
  const a = polar(radius, start);
  const b = polar(radius, end);
  const largeArc = end - start > 180 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${largeArc} 1 ${b.x} ${b.y}`;
}

/** Tight bounding box of a sector so each layer stays small. */
function sectorBox(start: number, end: number, inner: number) {
  const steps = Math.max(4, Math.ceil((end - start) / 6));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (let i = 0; i <= steps; i += 1) {
    const angle = start + ((end - start) * i) / steps;

    for (const radius of [OUTER_RADIUS, inner]) {
      const point = polar(radius, angle);
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
  }

  return {
    x: minX - BOX_PAD,
    y: minY - BOX_PAD,
    w: maxX - minX + BOX_PAD * 2,
    h: maxY - minY + BOX_PAD * 2,
  };
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/*
 * Cohesive palette: segments blend smoothly around the circle between
 * electric cyan -> midnight blue -> elegant violet -> steel graphite -> cyan.
 */
const TINT_ANCHORS: readonly (readonly [number, number, number])[] = [
  [43, 196, 242],
  [58, 99, 232],
  [125, 79, 224],
  [52, 76, 124],
];

function tintAt(t: number) {
  const count = TINT_ANCHORS.length;
  const p = t * count;
  const i = Math.floor(p) % count;
  const f = p - Math.floor(p);
  const a = TINT_ANCHORS[i];
  const b = TINT_ANCHORS[(i + 1) % count];
  const mix = (k: number) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
}

/** Stacked, offset copies of the face read as machined thickness (no extra 3D layers). */
const EXTRUDE = [
  { n: 3, fill: "#04061a" },
  { n: 2, fill: "#090e2c" },
  { n: 1, fill: "#121a46" },
] as const;

function segmentOf(event: ReactPointerEvent<SVGPathElement>) {
  return event.currentTarget.ownerSVGElement?.closest<HTMLElement>(".seg3d") ?? null;
}

/** Restart the CSS entrance animations (used when the overlay is shown again). */
function replayEntrance(scene: HTMLElement | null) {
  if (!scene) return;
  const targets = [scene, ...Array.from(scene.querySelectorAll<HTMLElement>(".seg3d"))];
  targets.forEach((el) => {
    el.style.animation = "none";
  });
  void scene.offsetWidth; // single forced reflow, only on show
  targets.forEach((el) => {
    el.style.animation = "";
  });
}

export default function RadialWheel({
  formats,
  selectedFormat,
  onSelectFormat,
}: RadialWheelProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLElement>(null);
  const signature = formats.map((format) => format.extension).join("|");

  // Entrance replays whenever the file (format set) changes or the overlay is re-shown.
  useEffect(() => {
    replayEntrance(sceneRef.current);
  }, [signature]);


  /*
   * Pointer parallax: ONE rAF loop that eases a single transform on the wheel.
   * No React state, no CSS-variable writes, no layout reads while moving.
   */
  useEffect(() => {
    if (prefersReducedMotion()) return;

    let frame = 0;
    let centerX = 0;
    let centerY = 0;
    let reach = 1;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const measure = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      // left/top anchor the scene's centre (it is translated by -50%/-50%).
      centerX = scene.offsetLeft;
      centerY = scene.offsetTop;
      reach = scene.offsetWidth * 0.7;
    };

    const apply = () => {
      const wheel = wheelRef.current;
      if (wheel) {
        wheel.style.transform =
          `perspective(1400px) rotateX(${(2 - currentY * 2.2).toFixed(2)}deg) ` +
          `rotateY(${(-1 + currentX * 2.6).toFixed(2)}deg)`;
      }
      const blob = blobRef.current;
      if (blob) {
        blob.style.transform =
          `translate3d(${(currentX * 12).toFixed(2)}%, ${(currentY * 12).toFixed(2)}%, 0)`;
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      apply();

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      measure(); // cheap: reads two integers from a clean layout; keeps us correct after re-positioning
      targetX = Math.max(-1, Math.min(1, (event.clientX - centerX) / reach));
      targetY = Math.max(-1, Math.min(1, (event.clientY - centerY) / reach));
      schedule();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  // The empty / unsupported case is shown as a compact notice by App.tsx.
  if (!formats.length) return null;

  const size = wheelSize();
  const unit = size / SPACE; // CSS px per design unit
  // Inner edge of the segments = edge of the transparent opening (+2 px of rim).
  const innerRadius = (HOLE_RADIUS + 2) / unit;
  const labelRadius = (OUTER_RADIUS + innerRadius) / 2 + 4;

  const segmentAngle = 360 / formats.length;
  const gap = Math.min(3.2, segmentAngle * 0.12);
  const showNames = formats.length <= 6;

  return (
    <div
      ref={sceneRef}
      className="wheel-scene"
      style={
        {
          "--wheel-size": `${size}px`,
          "--hole": `${HOLE_RADIUS}px`,
        } as CSSProperties
      }
    >
      {/* Shared materials, referenced by every segment so lighting stays consistent. */}
      <svg className="fo-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <linearGradient id="fo-metal" gradientUnits="userSpaceOnUse" x1="110" y1="70" x2="590" y2="640">
            <stop offset="0" stopColor="#53689c" />
            <stop offset=".2" stopColor="#2a3a68" />
            <stop offset=".48" stopColor="#121b3b" />
            <stop offset=".76" stopColor="#1e2650" />
            <stop offset="1" stopColor="#090c1e" />
          </linearGradient>
          <linearGradient id="fo-iris" gradientUnits="userSpaceOnUse" x1="60" y1="640" x2="640" y2="60">
            <stop offset="0" stopColor="#35d3ff" />
            <stop offset=".5" stopColor="#8d62ff" />
            <stop offset="1" stopColor="#f0dcae" />
          </linearGradient>
          <linearGradient id="fo-edge" gradientUnits="userSpaceOnUse" x1="110" y1="70" x2="590" y2="640">
            <stop offset="0" stopColor="#f3e3bb" stopOpacity=".95" />
            <stop offset=".36" stopColor="#8fe6ff" stopOpacity=".5" />
            <stop offset=".7" stopColor="#a78bff" stopOpacity=".55" />
            <stop offset="1" stopColor="#e9d3a0" stopOpacity=".7" />
          </linearGradient>
          <linearGradient id="fo-bevel" gradientUnits="userSpaceOnUse" x1="150" y1="90" x2="560" y2="610">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".42" />
            <stop offset=".45" stopColor="#ffffff" stopOpacity=".04" />
            <stop offset="1" stopColor="#000000" stopOpacity=".38" />
          </linearGradient>
          <linearGradient id="fo-sheen" gradientUnits="userSpaceOnUse" x1="150" y1="60" x2="450" y2="420">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".24" />
            <stop offset=".45" stopColor="#ffffff" stopOpacity=".04" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          {/* Static soft-shadow blur: rasterised once, never repainted. */}
          <filter id="fo-soft" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
      </svg>

      <div
        ref={wheelRef}
        className={`wheel${showNames ? "" : " dense"}`}
        role="group"
        aria-label="Available conversion formats"
      >
        <div className="wheel-shadow" />
        <div className="wheel-glow" />
        <div className="wheel-base" />
        <div className="wheel-bezel" />
        <div className="wheel-rim" />
        <div className="wheel-lip" />

        {formats.map((format, index) => {
          const start = -90 + segmentAngle * index + gap / 2;
          const end = -90 + segmentAngle * (index + 1) - gap / 2;
          const middle = (start + end) / 2;
          const label = polar(labelRadius, middle);
          const centroid = polar((OUTER_RADIUS + innerRadius) / 2, middle);
          const selected = selectedFormat === format.extension;
          const box = sectorBox(start, end, innerRadius);
          const d = sectorPath(start, end, OUTER_RADIUS, innerRadius);
          const viewBox = `${box.x} ${box.y} ${box.w} ${box.h}`;
          const tint = tintAt(index / formats.length);
          const radians = (middle * Math.PI) / 180;
          const gradientId = `fo-t${index}`;
          const gradientFrom = polar(innerRadius + 4, middle);
          const gradientTo = polar(OUTER_RADIUS, middle);
          const boxStyle: CSSProperties = {
            left: `${(box.x / SPACE) * 100}%`,
            top: `${(box.y / SPACE) * 100}%`,
            width: `${(box.w / SPACE) * 100}%`,
            height: `${(box.h / SPACE) * 100}%`,
          };

          function handleKey(event: KeyboardEvent<HTMLDivElement>) {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelectFormat(format);
            }
          }

          return (
            <div
              key={format.extension}
              className={`seg3d${selected ? " selected" : ""}`}
              style={
                {
                  "--accent": formatAccent(format.extension),
                  "--tint": tint,
                  "--i": index,
                  "--cx": `${(centroid.x / SPACE) * 100}%`,
                  "--cy": `${(centroid.y / SPACE) * 100}%`,
                  "--rx": (Math.cos(radians) * LIFT_SHIFT_PX).toFixed(2),
                  "--ry": (Math.sin(radians) * LIFT_SHIFT_PX).toFixed(2),
                } as CSSProperties
              }
              role="button"
              tabIndex={0}
              aria-label={`Convert to ${format.name}`}
              aria-pressed={selected}
              title={format.name}
              onClick={() => onSelectFormat(format)}
              onKeyDown={handleKey}
            >
              {/* Flat, non-moving hit layer: hover stays stable while visuals lift.
                  Pointer state lives in data-* attributes so React re-renders never reset it. */}
              <svg className="seg-hit" viewBox={viewBox} style={boxStyle} aria-hidden="true">
                <path
                  d={d}
                  onPointerEnter={(event) => {
                    const el = segmentOf(event);
                    if (el) el.dataset.hover = "1";
                  }}
                  onPointerLeave={(event) => {
                    const el = segmentOf(event);
                    if (el) {
                      delete el.dataset.hover;
                      delete el.dataset.press;
                    }
                  }}
                  onPointerDown={(event) => {
                    const el = segmentOf(event);
                    if (el) el.dataset.press = "1";
                  }}
                  onPointerUp={(event) => {
                    const el = segmentOf(event);
                    if (el) delete el.dataset.press;
                  }}
                />
              </svg>

              {/* Ground shadow: stays on the "table" while the segment lifts above it. */}
              <svg className="seg-layer seg-cast" viewBox={viewBox} style={boxStyle} aria-hidden="true">
                <path d={d} fill="#02030d" fillOpacity=".72" filter="url(#fo-soft)" transform="translate(2.5 7)" />
              </svg>

              <div className="seg-lift">
                <svg className="seg-layer seg-extrude" viewBox={viewBox} style={boxStyle} aria-hidden="true">
                  {EXTRUDE.map(({ n, fill }) => (
                    <path
                      key={n}
                      d={d}
                      fill={fill}
                      stroke="url(#fo-edge)"
                      strokeOpacity=".16"
                      strokeWidth="1.4"
                      transform={`translate(${(n * 1.5).toFixed(1)} ${(n * 4.2).toFixed(1)})`}
                    />
                  ))}
                </svg>

                <svg className="seg-layer seg-top" viewBox={viewBox} style={boxStyle} aria-hidden="true">
                  <defs>
                    <linearGradient
                      id={gradientId}
                      gradientUnits="userSpaceOnUse"
                      x1={gradientFrom.x}
                      y1={gradientFrom.y}
                      x2={gradientTo.x}
                      y2={gradientTo.y}
                    >
                      <stop offset="0" stopColor={tint} stopOpacity=".58" />
                      <stop offset=".55" stopColor={tint} stopOpacity=".16" />
                      <stop offset="1" stopColor={tint} stopOpacity=".05" />
                    </linearGradient>
                  </defs>
                  <path d={d} fill="url(#fo-metal)" stroke="url(#fo-edge)" strokeWidth="1.8" />
                  <path d={d} fill={`url(#${gradientId})`} />
                  <path d={d} fill="url(#fo-iris)" fillOpacity=".09" />
                  <path d={d} fill="url(#fo-sheen)" />
                  <path
                    d={sectorPath(start + 1.2, end - 1.2, OUTER_RADIUS - 5, innerRadius + 5)}
                    fill="none"
                    stroke="url(#fo-bevel)"
                    strokeWidth="1.4"
                  />
                  <path
                    d={arcPath(OUTER_RADIUS - 13, start + 3.5, end - 3.5)}
                    fill="none"
                    stroke={tint}
                    strokeOpacity=".5"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Hover / selected lighting: only its opacity animates (composited). */}
                <svg className="seg-layer seg-halo" viewBox={viewBox} style={boxStyle} aria-hidden="true">
                  <path d={d} fill={tint} fillOpacity=".26" />
                  <path d={d} fill="none" stroke="url(#fo-edge)" strokeWidth="2.4" />
                  <path
                    d={arcPath(OUTER_RADIUS - 13, start + 3.5, end - 3.5)}
                    fill="none"
                    stroke="#d9f5ff"
                    strokeOpacity=".9"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>

                <div
                  className="seg-label"
                  style={{
                    left: `${(label.x / SPACE) * 100}%`,
                    top: `${((label.y + 4) / SPACE) * 100}%`,
                  }}
                >
                  <span className="seg-symbol">{format.symbol}</span>
                  <span className="seg-ext">{format.extension}</span>
                  <span className="seg-name">{format.name}</span>
                </div>
              </div>
            </div>
          );
        })}

        <div className="wheel-sheen">
          <i ref={blobRef} />
        </div>
      </div>
    </div>
  );
}
