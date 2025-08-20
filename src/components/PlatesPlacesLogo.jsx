export default function PlatesPlacesLogo({ size = 36, showHealth = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="PlatesPlaces logo"
      style={{ borderRadius: 12, filter: "drop-shadow(0 6px 18px rgba(90,220,255,.35))" }}
    >
      <defs>
        <linearGradient id="ppg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(90,220,255)" />
          <stop offset="100%" stopColor="rgb(160,245,255)" />
        </linearGradient>
      </defs>

      {/* Base rounded tile */}
      <rect x="0" y="0" width="64" height="64" rx="14" fill="url(#ppg)" />

      {/* Plate */}
      <circle cx="32" cy="32" r="18" fill="rgba(255,255,255,.85)" />
      <circle cx="32" cy="32" r="12" fill="rgba(255,255,255,.15)" />

      {/* Fork */}
      <g fill="#0b1020" transform="translate(22,18)">
        <rect x="0" y="0" width="2.6" height="12" rx="1" />
        <rect x="3.4" y="0" width="2.6" height="12" rx="1" />
        <rect x="6.8" y="0" width="2.6" height="12" rx="1" />
        <rect x="3.4" y="12" width="2.6" height="12" rx="1" />
      </g>

      {/* Knife */}
      <g fill="#0b1020" transform="translate(38,18)">
        <path d="M0 0 C-4 10, -4 12, 0 12 L0 22 C0 23.1 .9 24 2 24H4V0Z" />
      </g>

      {/* Medical '+' badge (circled) */}
      {showHealth && (
        <g transform="translate(44,4)">
          <circle cx="10" cy="10" r="10" fill="#ffffff" stroke="#0bbf9f" strokeWidth="2" />
          <rect x="9" y="4.4" width="2" height="11.2" rx="1" fill="#0bbf9f" />
          <rect x="4.4" y="9" width="11.2" height="2" rx="1" fill="#0bbf9f" />
        </g>
      )}
    </svg>
  );
}
