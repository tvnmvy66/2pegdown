interface Snowflake {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
}

// Deterministic positions/timings avoid SSR hydration mismatches and keep zero JS runtime overhead.
const SNOWFLAKES: readonly Snowflake[] = [
  { id: 1, left: "3%", size: 3, duration: 11.5, delay: -2.1, drift: 14, opacity: 0.75 },
  { id: 2, left: "7%", size: 4, duration: 13.2, delay: -8.4, drift: -16, opacity: 0.6 },
  { id: 3, left: "11%", size: 2.5, duration: 9.8, delay: -4.6, drift: 10, opacity: 0.85 },
  { id: 4, left: "15%", size: 5, duration: 14.6, delay: -10.2, drift: -18, opacity: 0.5 },
  { id: 5, left: "19%", size: 3, duration: 10.9, delay: -1.4, drift: 12, opacity: 0.7 },
  { id: 6, left: "23%", size: 4.5, duration: 12.4, delay: -6.9, drift: -12, opacity: 0.65 },
  { id: 7, left: "27%", size: 2.5, duration: 9.4, delay: -5.3, drift: 15, opacity: 0.8 },
  { id: 8, left: "31%", size: 3.5, duration: 13.8, delay: -11.1, drift: -14, opacity: 0.55 },
  { id: 9, left: "35%", size: 4, duration: 11.2, delay: -3.7, drift: 16, opacity: 0.72 },
  { id: 10, left: "39%", size: 2.5, duration: 10.1, delay: -7.8, drift: -10, opacity: 0.82 },
  { id: 11, left: "43%", size: 5, duration: 15.0, delay: -9.5, drift: 18, opacity: 0.48 },
  { id: 12, left: "47%", size: 3, duration: 11.9, delay: -0.9, drift: -13, opacity: 0.74 },
  { id: 13, left: "51%", size: 4, duration: 12.7, delay: -6.2, drift: 14, opacity: 0.64 },
  { id: 14, left: "55%", size: 2.5, duration: 9.6, delay: -4.1, drift: -11, opacity: 0.85 },
  { id: 15, left: "59%", size: 3.5, duration: 13.4, delay: -12.0, drift: 15, opacity: 0.58 },
  { id: 16, left: "63%", size: 4.5, duration: 12.1, delay: -2.8, drift: -16, opacity: 0.68 },
  { id: 17, left: "67%", size: 3, duration: 10.6, delay: -8.9, drift: 12, opacity: 0.78 },
  { id: 18, left: "71%", size: 2.5, duration: 9.9, delay: -5.7, drift: -14, opacity: 0.8 },
  { id: 19, left: "75%", size: 5, duration: 14.3, delay: -7.1, drift: 17, opacity: 0.52 },
  { id: 20, left: "79%", size: 3.5, duration: 11.7, delay: -3.2, drift: -12, opacity: 0.7 },
  { id: 21, left: "83%", size: 4, duration: 12.9, delay: -10.6, drift: 13, opacity: 0.62 },
  { id: 22, left: "87%", size: 2.5, duration: 10.3, delay: -1.8, drift: -10, opacity: 0.84 },
  { id: 23, left: "91%", size: 4.5, duration: 13.6, delay: -6.5, drift: 15, opacity: 0.6 },
  { id: 24, left: "95%", size: 3, duration: 11.0, delay: -9.1, drift: -15, opacity: 0.76 },
  { id: 25, left: "14%", size: 3.5, duration: 14.0, delay: -13.4, drift: 11, opacity: 0.66 },
  { id: 26, left: "49%", size: 3, duration: 12.3, delay: -4.9, drift: -15, opacity: 0.72 },
  { id: 27, left: "73%", size: 4, duration: 13.1, delay: -11.7, drift: 12, opacity: 0.64 },
  { id: 28, left: "89%", size: 3, duration: 10.8, delay: -2.5, drift: -11, opacity: 0.78 }
];

export default function HeroSnow() {
  return (
    <div className="hero-snow" aria-hidden="true">
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="hero-flake"
          style={
            {
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              "--flake-drift": `${flake.drift}px`
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
