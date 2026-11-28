import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import ParticleField from "../fx/ParticleField";

interface CinematicIntroProps {
  onDone: () => void;
}

const ORBIT_PATH =
  "M 60 210 A 440 120 0 1 1 940 210 A 440 120 0 1 1 60 210";
const TITLE = "FileOrbit".split("");
const FADE_MS = 650;

export default function CinematicIntro({ onDone }: CinematicIntroProps) {
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    timers.current.push(window.setTimeout(onDone, FADE_MS));
  }, [onDone]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(window.setTimeout(finish, reduced ? 1100 : 4300));

    const onKey = (event: KeyboardEvent) => {
      if (["Escape", "Enter", " "].includes(event.key)) finish();
    };
    window.addEventListener("keydown", onKey);

    const pending = timers.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, [finish]);

  return (
    <div
      className={`intro${leaving ? " leaving" : ""}`}
      onClick={finish}
      role="presentation"
    >
      <ParticleField className="intro-particles" count={56} />
      <div className="intro-vignette" />

      <div className="intro-stage">
        <div className="intro-core-glow" />

        <div className="intro-rig" aria-hidden="true">
          <div className="rig-ring ring-a"><i /></div>
          <div className="rig-ring ring-b"><i /></div>
          <div className="rig-ring ring-c"><i /></div>
        </div>

        <svg
          className="intro-orbit"
          viewBox="0 0 1000 420"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="introLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7a5cff" />
              <stop offset="50%" stopColor="#36e5ff" />
              <stop offset="100%" stopColor="#3b82ff" />
            </linearGradient>
            <filter id="introGlow" x="-20%" y="-60%" width="140%" height="220%">
              <feGaussianBlur stdDeviation="5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g transform="rotate(-14 500 210)">
            <path d={ORBIT_PATH} className="orbit-ghost" />
            <path
              id="introOrbitPath"
              d={ORBIT_PATH}
              pathLength={1}
              className="orbit-draw"
              stroke="url(#introLine)"
              filter="url(#introGlow)"
            />
            {[0, 1, 2, 3, 4].map((n) => (
              <circle
                key={n}
                r={7 - n * 1.1}
                fillOpacity={1 - n * 0.18}
                className="orbit-light"
                style={{ opacity: 0, animationDelay: `${1.1 + n * 0.04}s` }}
              >
                <animateMotion
                  dur="3.4s"
                  begin={`${1.1 + n * 0.055}s`}
                  repeatCount="indefinite"
                >
                  <mpath href="#introOrbitPath" />
                </animateMotion>
              </circle>
            ))}
          </g>
        </svg>

        <div className="intro-text">
          <h1 className="intro-title" aria-label="FileOrbit">
            {TITLE.map((char, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={i >= 4 ? "orb" : undefined}
                style={{ "--i": i } as CSSProperties}
              >
                {char}
              </span>
            ))}
          </h1>
          <p className="intro-tagline">Convert files. Stay in orbit.</p>
        </div>
      </div>

      <button
        type="button"
        className="intro-skip"
        onClick={(event) => {
          event.stopPropagation();
          finish();
        }}
      >
        Skip
      </button>
    </div>
  );
}
