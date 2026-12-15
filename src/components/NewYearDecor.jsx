// Qor zarralari: qiymatlar indeksdan hisoblanadi, shuning uchun qayta renderda sakramaydi
const FLAKES = Array.from({ length: 45 }, (_, i) => {
  const duration = 9 + ((i * 7) % 10);
  return {
    left: `${(i * 61.8) % 100}%`,
    size: 3 + ((i * 5) % 7),
    opacity: 0.45 + ((i * 3) % 6) / 10,
    duration: `${duration}s`,
    delay: `-${(i * 3.7) % duration}s`,
    drift: `${((i * 37) % 120) - 60}px`,
  };
});

/** Ota element `relative` bo'lishi kerak. */
export function Snowfall() {
  return (
    <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snow-fall"
          style={{
            left: f.left,
            opacity: f.opacity,
            animationDuration: f.duration,
            animationDelay: f.delay,
            "--snow-drift": f.drift,
          }}
        >
          <span className="snow-flake" style={{ width: f.size, height: f.size }} />
        </span>
      ))}
    </div>
  );
}

/** Logo ustidagi qalpoqcha. Ota element `relative` bo'lishi kerak. */
export function SantaHat() {
  return (
    <svg
      viewBox="0 0 120 66"
      className="absolute left-[-2%] top-[-22%] w-[108%] pointer-events-none drop-shadow-md"
      aria-hidden="true"
    >
      <path d="M14 48C20 18 44 2 68 4c24 2 38 18 42 40l-10 2c-3-9-8-14-14-16l6 16Z" fill="#dc2626" />
      <path d="M86 30c-8-10-20-14-32-12 14 2 24 12 30 28h8Z" fill="#991b1b" opacity=".55" />
      <path d="M12 49c24-12 58-13 82-3" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      <circle cx="108" cy="47" r="9" fill="#fff" />
    </svg>
  );
}
