/**
 * Bouncing football shown while data loads. Built from spans only, so it can
 * replace text inside a <p>. Styles live in index.css (.ball-loader).
 */
export function BallLoader({ size = 44 }: { size?: number }) {
  return (
    <span role="status" className="ball-loader" style={{ fontSize: size }}>
      <span className="sr-only">Yüklənir...</span>
      <span className="ball-loader-bounce" aria-hidden="true">
        <svg className="ball-loader-ball" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="#fff" stroke="#0f172a" strokeWidth="5" />
          <g stroke="#0f172a" strokeWidth="4" strokeLinecap="round">
            <path d="M50 33V8M66 45l24-8M60 64l15 20M40 64L25 84M34 45l-24-8" />
          </g>
          <g fill="#0f172a">
            <path d="M50 32l17 12.500-6.500 20h-21L33 44.500z" />
            <path d="M37 6.500h26L50 17zM93 33l3 24-12-13zM82 82L66 93l3-16zM18 82l16 11-3-16zM7 33L4 57l12-13z" />
          </g>
        </svg>
      </span>
      <span className="ball-loader-shadow" aria-hidden="true" />
    </span>
  );
}
