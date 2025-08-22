// src/components/RadarMap.jsx
import { useMemo } from "react";
import "./weather.css";

/**
 * Live radar via Windy embed (no API key).
 * - Centers on the provided {lat, lon}
 * - Shows past → now → next few hours
 * - Matches your dark card styling
 *
 * Props:
 *   center?: { lat: number, lon: number }
 *   zoom?: number (default 9; typical 8–10 works well for radar)
 *   height?: number (px, default 360)
 */
export default function RadarMap({ center, zoom = 9, height = 360 }) {
  // Sensible fallbacks if center isn't ready yet
  const lat = Number(center?.lat ?? 39.5);
  const lon = Number(center?.lon ?? -98.35);
  const z = Number(center ? zoom : Math.min(8, zoom)); // zoom out a bit if no precise center

  // Build Windy embed URL
  const src = useMemo(() => {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lon),
      zoom: String(z),
      overlay: "radar",
      product: "radar",
      level: "surface",
      menu: "",              // hide side menu
      message: "",           // hide top banner
      marker: "false",
      calendar: "now",
      pressure: "false",
      type: "map",
      location: "coordinates",
      detail: "",
      detailLat: String(lat),
      detailLon: String(lon),
      metricWind: "mph",
      metricTemp: "°F",
      radarRange: "3",       // ~3h window (past/now/near future)
    });
    return `https://embed.windy.com/embed2.html?${params.toString()}`;
  }, [lat, lon, z]);

  return (
    <div className="radar-block">
      <div className="radar-header">
        <h3>Live Radar</h3>
        <span className="radar-hint">Data: Windy • Past → Now → Next few hours</span>
      </div>

      <div className="radar-embed-wrap" style={{ height }}>
        <iframe
          className="radar-embed"
          title="Live Radar"
          src={src}
          allow="fullscreen"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}
