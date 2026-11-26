import { useEffect, useRef, useState } from "react";
import { DURATION, startEngine, type Engine } from "./engine/engine";
import { Scene } from "./view/draw";

const SPEEDS = [0.5, 1, 1.5, 2];

export function App() {
  const svgRef = useRef<SVGSVGElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const engine = startEngine(svg, setPlaying);
    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  return (
    <main className="stage">
      <svg ref={svgRef} className="city" role="img" aria-label="An illustrated miniature city constructing itself">
        <defs>
          <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <Scene />
      </svg>

      <div className="grain" aria-hidden="true">
        <svg>
          <defs>
            <filter id="paper" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.55" />
              </feComponentTransfer>
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#paper)" />
        </svg>
      </div>
      <div className="plate" aria-hidden="true" />

      <header className="title">
        <p className="kicker">Miniature</p>
        <p id="phase-label" className="phase">The Canvas</p>
      </header>

      <footer className="hud">
        <div className="controls">
          <button
            type="button"
            className="icon"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => engineRef.current?.toggle()}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            type="button"
            className="icon"
            aria-label="Restart"
            onClick={() => engineRef.current?.restart()}
          >
            <RestartIcon />
          </button>
          <label className="seek-wrap">
            <span className="sr">Animation progress</span>
            <input
              id="seek"
              type="range"
              min={0}
              max={DURATION}
              step={0.1}
              defaultValue={0}
              onChange={(event) => engineRef.current?.seek(parseFloat(event.target.value))}
            />
            <span className="track" aria-hidden="true">
              <span id="progress-fill" />
            </span>
          </label>
          <div className="speeds" role="group" aria-label="Speed">
            {SPEEDS.map((value) => (
              <button
                key={value}
                type="button"
                className={value === speed ? "on" : ""}
                onClick={() => {
                  setSpeed(value);
                  engineRef.current?.setSpeed(value);
                }}
              >
                {value === 0.5 ? "½" : value === 1.5 ? "1½" : `${value}×`}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5 3.2v9.6L13 8 5 3.2Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.2 3h2.4v10H4.2V3Zm5.2 0h2.4v10H9.4V3Z" />
    </svg>
  );
}

function RestartIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2.4a5.6 5.6 0 1 1-4.9 2.9" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.6 2.2v3.4h3.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
