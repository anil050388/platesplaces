import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import Hourly24 from "./Hourly24";
import RadarMap from "./RadarMap";
import ErrorBoundary from "./ErrorBoundary";
import "./weather.css";


// NEW: format a date in a specific IANA time zone
function fmtInTz(dateLike, timeZone, opts) {
  if (!dateLike) return "";
  return new Date(dateLike).toLocaleString(undefined, { timeZone, ...opts });
}


function pickCurrentPeriod(periods = []) {
  const now = new Date();
  let cur = periods?.find?.((p) => {
    const s = new Date(p.startTime);
    const e = new Date(p.endTime);
    return s <= now && now < e;
  });
  if (!cur) cur = periods?.find?.((p) => new Date(p.startTime) > now) || periods?.[0];
  return cur || null;
}

function formatWindow(p, timeZone) {
  if (!p?.startTime || !p?.endTime) return "";
  const sStr = fmtInTz(p.startTime, timeZone, { weekday: "short", hour: "numeric", minute: "2-digit" });
  const eStr = fmtInTz(p.endTime,   timeZone, { hour: "numeric", minute: "2-digit" });
  return `${sStr}–${eStr}`;
}


export default function WeatherResult({ periods, observation, hourly, center, timeZone }) {
  const period = useMemo(() => pickCurrentPeriod(periods), [periods]);
  const cardRef = useRef(null);

  const useObs = (() => {
    const t =
      observation?.observedAt instanceof Date
        ? observation.observedAt
        : observation?.observedAt
        ? new Date(observation.observedAt)
        : null;
    if (!t) return false;
    const ageMin = (Date.now() - t.getTime()) / (1000 * 60);
    return ageMin <= 90;
  })();

  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 12, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out" }
    );
  }, [useObs, period?.startTime, period?.endTime, observation?.observedAt]);

  if (!period && !useObs) {
    return <div className="helper error" style={{ marginTop: 8 }}>No forecast available right now.</div>;
  }

  const card = useObs ? (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 className="fc-name">Now</h3>
        <div className="fc-icon">
          {observation?.icon ? (
            <img src={observation.icon} alt={observation?.text || "Observed"} loading="lazy" />
          ) : (
            <span style={{ opacity: 0.7 }}>OBS</span>
          )}
        </div>
      </div>

      <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
        <div className="fc-temp">
          {observation?.temperatureF != null ? Math.round(observation.temperatureF) : "—"}°F
        </div>
        <div className="fc-meta">
          <div>{observation?.windMph != null ? Math.round(observation.windMph) : "—"} mph</div>
          <div>{observation?.windDir || "—"}</div>
        </div>
      </div>

      <div style={{ marginTop: 12, opacity: 0.98 }}>{observation?.text || "Current conditions"}</div>
      <div className="fc-time">
 {observation?.observedAt
   ? `Observed ${fmtInTz(observation.observedAt, timeZone, {
       hour: "numeric", minute: "2-digit",
     })}`
   : ""}
      </div>
    </>
  ) : (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 className="fc-name">Now</h3>
        <div className="fc-icon">
          {period?.icon && <img src={period.icon} alt={period?.shortForecast || "Forecast"} loading="lazy" />}
        </div>
      </div>

      <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
        <div className="fc-temp">
          {period?.temperature}°{period?.temperatureUnit}
        </div>
        <div className="fc-meta">
          <div>{period?.windSpeed || "— mph"}</div>
          <div>{period?.windDirection || "—"}</div>
        </div>
      </div>

      <div style={{ marginTop: 12, opacity: 0.98 }}>{period?.shortForecast}</div>
       <div className="fc-time">{period ? formatWindow(period, timeZone) : ""}</div>
    </>
  );

  const hasCenter = !!(center?.lat && center?.lon);
  const radarKey = hasCenter ? `${center.lat.toFixed(3)},${center.lon.toFixed(3)}` : "nocenter";

  return (
    <>
      <div className="forecast-single">
        <div className="forecast-card forecast-card--xl crisp" ref={cardRef}>{card}</div>
      </div>

      {Array.isArray(hourly) && hourly.length > 0 && (
        <div className="forecast-single">
          <ErrorBoundary>
            <Hourly24 hours={hourly} timeZone={timeZone} />
          </ErrorBoundary>
        </div>
      )}

      {hasCenter && (
        <div className="forecast-single">
          <ErrorBoundary>
            <RadarMap key={radarKey} center={center} zoom={9} height={360} />
          </ErrorBoundary>
        </div>
      )}
    </>
  );
}
