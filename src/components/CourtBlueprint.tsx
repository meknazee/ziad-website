export const CourtBlueprint = ({ className = "" }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1200 620"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    className={`pointer-events-none select-none ${className}`}
  >
    {/* Subtle architectural grid */}
    <defs>
      <pattern id="court-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path
          d="M 40 0 L 0 0 0 40"
          stroke="hsl(var(--court-line) / 0.05)"
          strokeWidth="1"
        />
      </pattern>
    </defs>
    <rect width="1200" height="620" fill="url(#court-grid)" />

    {/* Regulation tennis court blueprint (scaled horizontal layout) */}
    <g stroke="hsl(var(--court-line) / 0.16)" strokeWidth="2">
      {/* Outer doubles boundary */}
      <rect x="70" y="60" width="1060" height="500" />

      {/* Singles sidelines */}
      <line x1="70" y1="126" x2="1130" y2="126" />
      <line x1="70" y1="494" x2="1130" y2="494" />

      {/* Service lines */}
      <line x1="330" y1="126" x2="330" y2="494" />
      <line x1="870" y1="126" x2="870" y2="494" />

      {/* Center service line */}
      <line x1="330" y1="310" x2="870" y2="310" />

      {/* Baseline center marks */}
      <line x1="70" y1="310" x2="92" y2="310" />
      <line x1="1108" y1="310" x2="1130" y2="310" />
    </g>

    {/* Net line + posts */}
    <g stroke="hsl(var(--accent) / 0.35)" strokeWidth="2.5">
      <line x1="600" y1="34" x2="600" y2="586" strokeDasharray="8 6" />
      <circle cx="600" cy="34" r="5" fill="hsl(var(--accent) / 0.45)" />
      <circle cx="600" cy="586" r="5" fill="hsl(var(--accent) / 0.45)" />
    </g>

    {/* Blueprint corner registration ticks */}
    <g stroke="hsl(var(--court-line) / 0.28)" strokeWidth="1.5">
      <path d="M 52 60 H 64 M 70 42 V 54" />
      <path d="M 1136 60 H 1148 M 1130 42 V 54" />
      <path d="M 52 560 H 64 M 70 566 V 578" />
      <path d="M 1136 560 H 1148 M 1130 566 V 578" />
    </g>
  </svg>
);