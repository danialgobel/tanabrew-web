import { useEffect, useRef } from "react";
import {
  applyScrollImpulse,
  buildPathD,
  createWaveState,
  stepPhysics,
  type WaveState,
} from "@/lib/wavePhysics";

interface ElasticWaveDividerProps {
  fillColor: string;
  waveEdge?: "bottom" | "top";
  className?: string;
}

const SVG_W = 400;
const SVG_H = 120;
const BASE_Y = 60;
const WAVE_SCALE = 1;

export function ElasticWaveDivider({
  fillColor,
  waveEdge = "bottom",
  className = "",
}: ElasticWaveDividerProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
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
      const dt =
        lastTimeRef.current != null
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
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;
      if (Math.abs(delta) < 0.5) return;

      // Skip hidden off-screen waves for crisp 60fps
      if (wrapRef.current) {
        const rect = wrapRef.current.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
      }

      const vel = delta * 36;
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
      ref={wrapRef}
      className={`pointer-events-none select-none overflow-hidden -mt-8 sm:-mt-12 ${className}`}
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
          height: "clamp(64px, 8vw, 110px)",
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
