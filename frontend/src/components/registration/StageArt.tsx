import { useId } from "react";
import "./stage.css";

/* ------------------------------------------------------------------------------------------------
 * Original "award night" stage artwork in the brand's blue palette: light beams, a faint industrial
 * horizon, a reflective floor and a neon frame. Drawn here as vectors; no third-party images.
 * ---------------------------------------------------------------------------------------------- */

/** Light beams from the rig: [source x, centre of the pool on the floor, half width there] */
const BEAMS: [number, number, number][] = [
  [150, 60, 90],
  [380, 300, 80],
  [600, 600, 120],
  [820, 900, 80],
  [1050, 1140, 90],
];

/** One side of the industrial horizon: [x, width, height]. The other side is its mirror image. */
const PLANT: [number, number, number][] = [
  [0, 46, 190], [52, 14, 300], [74, 62, 130], [142, 10, 250], [158, 40, 170], [206, 12, 210], [224, 52, 96],
];

const FLOOR = 640;

export function StageBackdrop({ className = "" }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <svg className={`stage-back ${className}`} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfe6ff" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#3f7fe0" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#3f7fe0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0%" stopColor="#fff" />
          <stop offset="25%" stopColor="#a9dcff" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#2f6fd6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-pool`}>
          <stop offset="0%" stopColor="#6fb8ff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1c4fae" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12356e" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#040d1f" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="0" y1={FLOOR} x2="0" y2="800" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7fc4ff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#7fc4ff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* industrial horizon */}
      {[false, true].map((mirrored) => (
        <g key={String(mirrored)} transform={mirrored ? "translate(1200 0) scale(-1 1)" : undefined}>
          {PLANT.map(([x, w, h]) => (
            <g key={x}>
              <rect x={x} y={FLOOR - h} width={w} height={h} fill="#0f2c5c" opacity="0.55" />
              <rect x={x} y={FLOOR - h} width={w} height="2" fill="#5aa7ff" opacity="0.55" />
              <circle cx={x + w / 2} cy={FLOOR - h + 14} r="1.8" fill="#bfe6ff" opacity="0.8" />
            </g>
          ))}
          <path d={`M0 ${FLOOR - 70} H250 M0 ${FLOOR - 118} H150 L176 ${FLOOR - 92} H268`} fill="none" stroke="#3d7fd6" strokeWidth="2" opacity="0.45" />
        </g>
      ))}

      {/* beams and lamps */}
      <g className="stage-beams">
        {BEAMS.map(([x, foot, half], i) => (
          <polygon key={x} className="stage-beam" style={{ animationDelay: `${-i * 1.7}s` }} points={`${x - 6},0 ${x + 6},0 ${foot + half},${FLOOR} ${foot - half},${FLOOR}`} fill={ref("beam")} />
        ))}
      </g>
      {BEAMS.map(([x]) => (
        <circle key={x} cx={x} cy="6" r="26" fill={ref("lamp")} />
      ))}

      {/* reflective floor */}
      <rect x="0" y={FLOOR} width="1200" height={800 - FLOOR} fill={ref("floor")} />
      <rect x="0" y={FLOOR} width="1200" height="1.5" fill="#8fd0ff" opacity="0.6" />
      {[-900, -520, -250, -60, 90, 210, 990, 1110, 1260, 1450, 1720, 2100].map((end) => (
        <line key={end} x1={600 + (end - 600) * 0.28} y1={FLOOR} x2={end} y2="800" stroke={ref("line")} strokeWidth="1" />
      ))}
      <ellipse cx="600" cy={FLOOR + 34} rx="330" ry="46" fill={ref("pool")} />
      <ellipse cx="600" cy={FLOOR + 34} rx="250" ry="28" fill="none" stroke="#9fdcff" strokeWidth="1.5" opacity="0.5" />
      <ellipse cx="600" cy={FLOOR + 34} rx="170" ry="18" fill="none" stroke="#9fdcff" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

/** Cut-corner neon frame around the centre of the stage. It stretches with its box; strokes keep their width. */
export function StageFrame() {
  const outer = "M14 1 H86 L99 17 V83 L86 99 H14 L1 83 V17 Z";
  const inner = "M16.5 5 H83.5 L95 19.5 V80.5 L83.5 95 H16.5 L5 80.5 V19.5 Z";
  return (
    <svg className="stage-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path className="stage-frame-glow" d={outer} />
      <path className="stage-frame-edge" d={outer} />
      <path className="stage-frame-inner" d={inner} />
      {/* a short light that travels around the frame */}
      <path className="stage-frame-run" d={outer} pathLength={100} />
    </svg>
  );
}
