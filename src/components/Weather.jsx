import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import WeatherSearch from "./WeatherSearch.jsx";
import SkyFX from "./SkyFX.jsx";
import "./weather.css";

export default function Weather() {
  const shellRef = useRef(null);
  const [mode, setMode] = useState("default"); // sunny | partly | clouds | rain | snow | fog | storm | wind | default

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".weather-card",
        { scale: 0.96, y: 20, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }
      );
    }, shellRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={shellRef} className="weather-shell">
      {/* Reactive animated sky */}
      <SkyFX mode={mode} />

      <div className="weather-card">
        <h2 className="wlk-title">Weather Lookup</h2>
        <p className="wlk-sub">Search forecasts by city or coordinates.</p>
        <WeatherSearch className="wlk-form" onModeChange={setMode} />
      </div>
    </div>
  );
}
