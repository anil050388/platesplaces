import "./weather.css";

function roundMaybe(v) {
  return Number.isFinite(v) ? Math.round(v) : null;
}

export default function Hourly24({ hours, timeZone }) {
  if (!hours.length) return null;

  // Scale from min/max temps
  const temps = hours.map((h) => h.temperature).filter(Number.isFinite);
  const tMin = temps.length ? Math.min(...temps) : 0;
  const tMax = temps.length ? Math.max(...temps) : 1;
  const range = Math.max(1, tMax - tMin);

  // SVG sizing (responsive via viewBox)
  const PAD = 6;
  const H = 140;           // total SVG height
  const W = 720;           // total SVG width
  const BASE = H - PAD - 18; // baseline where labels sit

  const GAP = 6;
  const barW = (W - PAD * 2 - (hours.length - 1) * GAP) / Math.max(1, hours.length);

  const barTopY = (t) => {
    if (!Number.isFinite(t)) return BASE - 8;
    const norm = (t - tMin) / range;
    const h = 18 + norm * (H - 56); // minimum bar height for visibility
    return BASE - h;
  };

  return (
    <div className="hourly-wrap">
      <div className="hourly-header">
        <div className="hourly-title">Next 24 hours (°F)</div>
        <div className="hourly-range">
          {tMin}°–{tMax}°
        </div>
      </div>

      <div className="hourly-bars">
        <svg
          className="hourly-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Hourly temperature bars for the next 24 hours"
        >
          {/* subtle baseline */}
          <line
            x1={PAD}
            y1={BASE + 0.5}
            x2={W - PAD}
            y2={BASE + 0.5}
            stroke="rgba(255,255,255,.12)"
            strokeWidth="1"
          />

          {hours.map((h, i) => {
            const x = PAD + i * (barW + GAP);
            const top = barTopY(h.temperature);
            const height = Math.max(2, BASE - top);

            const centerX = x + barW / 2;

            const timeLabel = new Date(h.startTime).toLocaleTimeString([], { hour: "numeric", timeZone });
            const temp = Number.isFinite(h.temperature) ? `${h.temperature}°F` : "—";
            const pop = roundMaybe(h.probabilityOfPrecipitation?.value);
            const rh = roundMaybe(h.relativeHumidity?.value);
            const sf = h.shortForecast || "";

            const tip =
              `${timeLabel} • ${temp} • RH ${rh ?? "—"}% • Rain ${pop ?? "—"}%` +
              (sf ? ` • ${sf}` : "");

            return (
              <g key={h.startTime}>
                <rect
                  x={x}
                  y={top}
                  rx="6"
                  width={Math.max(2, barW)}
                  height={height}
                  className="hourly-bar"
                >
                  <title>{tip}</title>
                </rect>

                {/* draw every 3rd label inside the SVG so it can’t “run together” */}
                {i % 3 === 0 && (
                  <text
                    x={centerX}
                    y={H - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fill="rgba(255,255,255,.65)"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {timeLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
