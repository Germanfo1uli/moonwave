"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState, type CSSProperties } from "react";

const waveShapes = [
  "M0 106C150 38 312 157 492 92C690 20 802 138 1000 88C1172 45 1280 112 1440 68V220H0Z",
  "M0 82C170 138 326 38 515 102C714 170 858 35 1048 94C1210 144 1328 41 1440 91V220H0Z",
  "M0 106C150 38 312 157 492 92C690 20 802 138 1000 88C1172 45 1280 112 1440 68V220H0Z",
];

type BubbleSpec = {
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  compactX?: number;
  compactY?: number;
};

const bubbles: BubbleSpec[] = [
  { x: 9, y: 66, size: 32, delay: 0.1, duration: 5.4, drift: 14, compactY: 60 },
  { x: 19, y: 51, size: 24, delay: 1.5, duration: 6.8, drift: -10, compactY: 80 },
  { x: 11, y: 91, size: 21, delay: 0.7, duration: 7.3, drift: -12 },
  { x: 26, y: 83, size: 35, delay: 2.8, duration: 7.1, drift: 12 },
  { x: 78, y: 69, size: 28, delay: 0.3, duration: 6.2, drift: -16, compactY: 62 },
  { x: 90, y: 49, size: 21, delay: 2.2, duration: 5.6, drift: 11, compactY: 81 },
  { x: 86, y: 91, size: 34, delay: 1.1, duration: 7.6, drift: 16 },
  { x: 95, y: 77, size: 22, delay: 3.2, duration: 6.4, drift: -15 },
  { x: 5, y: 38, size: 14, delay: 0.6, duration: 7.8, drift: 12 },
  { x: 31, y: 40, size: 15, delay: 1.1, duration: 8.2, drift: -16, compactX: 26, compactY: 52 },
  { x: 70, y: 44, size: 17, delay: 1.8, duration: 8.4, drift: 14, compactX: 74, compactY: 56 },
  { x: 96, y: 34, size: 13, delay: 2.7, duration: 7.5, drift: -14 },
];

function Bubble({ x, y, size, delay, duration, drift, compactX = x < 50 ? 12 : 88, compactY }: BubbleSpec) {
  const [popping, setPopping] = useState(false);
  const [cycle, setCycle] = useState(0);

  return (
    <div
      key={cycle}
      className="liquid-bubble-flight"
      data-popping={popping}
      data-compact={compactY !== undefined}
      style={{
        "--bubble-x": `${x}%`,
        "--bubble-y": `${y}%`,
        "--bubble-size": `${size}px`,
        "--bubble-delay": `${delay}s`,
        "--bubble-duration": `${duration}s`,
        "--bubble-drift": `${drift}px`,
        "--bubble-compact-x": `${compactX}%`,
        "--bubble-compact-y": `${compactY ?? 0}px`,
      } as CSSProperties}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setPopping(true);
      }}
    >
      <button
        className="liquid-bubble"
        type="button"
        aria-label="Лопнуть пузырёк"
        disabled={popping}
        onClick={() => setPopping(true)}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget || !popping) return;
          setPopping(false);
          setCycle((current) => current + 1);
        }}
      />
    </div>
  );
}

export default function LiquidBackground() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <div className="liquid-fill" aria-hidden="true">
        <svg className="liquid-edge" viewBox="0 0 1440 220" width="100%" height="220" preserveAspectRatio="none">
          <defs>
            <linearGradient id="liquid-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--ink)" />
              <stop offset="0.55" stopColor="var(--auth-liquid-middle)" />
              <stop offset="1" stopColor="var(--ink)" />
            </linearGradient>
          </defs>
          <motion.path
            d={waveShapes[0]}
            fill="url(#liquid-gradient)"
            animate={reduceMotion ? undefined : { d: waveShapes }}
            transition={{ duration: 1.65, ease: "easeInOut" }}
          />
        </svg>
        <div className="liquid-body" />
      </div>
      <div className="liquid-bubbles">
        {bubbles.map((bubble) => <Bubble key={bubble.x} {...bubble} />)}
      </div>
    </>
  );
}
