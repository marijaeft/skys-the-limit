import { useMemo } from "react";

// Light, CSS-only snowfall. Decorative: no clicks, hidden for reduced motion.
export default function Snowfall({ count = 60 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const big = i % 7 === 0; // a few ❄ shapes among the soft dots
        return {
          big,
          left: Math.random() * 100,
          size: big ? 12 + Math.random() * 10 : 3 + Math.random() * 5,
          duration: 5 + Math.random() * 5,
          delay: -Math.random() * 10,
          drift: (Math.random() * 2 - 1) * 60,
          opacity: 0.55 + Math.random() * 0.45,
        };
      }),
    [count]
  );

  return (
    <div aria-hidden="true" className="snowfall pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className={f.big ? "snowflake snowflake-star" : "snowflake"}
          style={{
            left: `${f.left}%`,
            width: f.big ? undefined : `${f.size}px`,
            height: f.big ? undefined : `${f.size}px`,
            fontSize: f.big ? `${f.size}px` : undefined,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            "--drift": `${f.drift}px`,
          }}
        >
          {f.big ? "❄" : null}
        </span>
      ))}
    </div>
  );
}
