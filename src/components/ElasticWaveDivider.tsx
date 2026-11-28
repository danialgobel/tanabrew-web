import { useEffect, useRef } from "react";
import {
  applyScrollImpulse,
  buildPathD,
  createWaveState,
  stepPhysics,
  type WaveState,
} from "@/lib/wavePhysics";

interface ElasticWaveDividerProps {
  /** Fill color of the wave shape (the section below / above the divider). */
  fillColor: string;
  /**
   * "bottom" (default): wave sits at the bottom of the current section,
   *   conveying into the next section's color. The wave curves downward from
   *   a flat mid line.
   * "top": wave sits at the top of the current section (flip Y).
   */
  waveEdge?: "bottom" | "top";
  className?: string;
}

const SVG_W = 100;   // viewBox width (percentage units)
const SVG_H = 60;    // viewBox height (px equivalent units)
const BASE_Y = 20;   // flat-line Y inside SVG for the wave midpoint
const WAVE_SCALE = 1.2;

export function ElasticWaveDivider({
  fillColor,
  waveEdge = "bottom",
  className = "",
}: ElasticWaveDividerProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const stateRef = useRef<WaveState>(createWaveState());
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const lastScrollYRef = useRef<number>(
    typeof window !== "undefined" ? window.scrollY : 0
  );
  const isMovingRef = useRef(false);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    function renderFrame(now: number) {
      const dt = lastTimeRef.current != null
        ? Math.min((now - lastTimeRef.current) / 1000, 0.05)
        : 0.016;
      lastTimeRef.current = now;

      const still = !stepPhysics(stateRef.current, dt, WAVE_SCALE);
      const d = buildPathD(stateRef.current, BASE_Y, SVG_H, SVG_W);
      path!.setAttribute("d", d);

      if (still) {
        isMovingRef.current = false;
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(renderFrame);
      }
    }

    function startLoop() {
      if (!isMovingRef.current) {
        isMovingRef.current = true;
        lastTimeRef.current = null;
        rafRef.current = requestAnimationFrame(renderFrame);
      }
    }

    function handleScroll() {
      const currentY = window.scrollY;
      const vel = (currentY - lastScrollYRef.current) * 60; // approx px/s at 60fps
      lastScrollYRef.current = currentY;

      applyScrollImpulse(stateRef.current, vel, WAVE_SCALE);
      startLoop();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const flip = waveEdge === "top";

  return (
    <div
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      style={{ lineHeight: 0 }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          display: "block",
          width: "100%",
          height: "clamp(32px, 5vw, 60px)",
          transform: flip ? "scaleY(-1)" : undefined,
        }}
      >
        <path
          ref={pathRef}
          d={buildPathD(createWaveState(), BASE_Y, SVG_H, SVG_W)}
          fill={fillColor}
        />
      </svg>
    </div>
  );
}
