import { useEffect, useMemo, useState } from "react";
import { gsap } from "gsap";
import WeatherResult from "./WeatherResult";
import "./weather.css";

/* ---------------- Geolocation helpers ---------------- */
const GEO_OPTS = { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 };

function humanizeGeoError(err) {
  if (!err) return "Couldn't get your location.";
  if (err.code === 1) return "Location permission is blocked or denied for this site.";
  if (err.code === 2) return "Location is temporarily unavailable.";
  if (err.code === 3) return "Location request timed out.";
  if (err.message === "UNSUPPORTED") return "This browser doesn't support geolocation.";
  return err.message || "Couldn't get your location.";
}

function getDeviceLocation() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("UNSUPPORTED"));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(err),
      GEO_OPTS
    );
  });
}

// IP fallback (approx city-level)
async function getApproxLocationFromIP() {
  const r = await fetch("https://ipapi.co/json/");
  if (!r.ok) throw new Error("IP lookup failed");
  const j = await r.json();
  if (!j?.latitude || !j?.longitude) throw new Error("No IP coords");
  return { lat: j.latitude, lon: j.longitude, city: j.city, region: j.region };
}

/* ---------------- Geocoding helpers ---------------- */
function parseLatLonLoose(q) {
  const m = q.trim().match(/^\s*(-?\d{1,3}\.\d+)[,\s]+\s*(-?\d{1,3}\.\d+)\s*$/);
  if (!m) return null;
  const lat = parseFloat(m[1]);
  const lon = parseFloat(m[2]);
  if (Number.isFinite(lat) && Number.isFinite(lon)) return { lat, lon };
  return null;
}

function parseCityState(input) {
  const m = /^\s*([a-zA-Z .'-]+)\s*,\s*([A-Za-z]{2})\s*$/.exec(input);
  if (!m) return null;
  return { city: m[1].trim(), state: m[2].trim().toUpperCase() };
}

async function geocodeOSM(query) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "us");
  const resp = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  if (!resp.ok) throw new Error("OSM geocoder error");
  const arr = await resp.json();
  if (!arr?.length) throw new Error("No match found");
  return { lat: parseFloat(arr[0].lat), lon: parseFloat(arr[0].lon) };
}

async function geocodeCensusOneLine(query) {
  const url = new URL("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress");
  url.searchParams.set("address", query);
  url.searchParams.set("benchmark", "Public_AR_Current");
  url.searchParams.set("format", "json");
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("Census geocoder error");
  const data = await resp.json();
  const m = data?.result?.addressMatches?.[0]?.coordinates;
  if (!m) throw new Error("No match found");
  return { lat: m.y, lon: m.x }; // y=lat, x=lon
}

async function geocodeCensusCityState(city, state) {
  const url = new URL("https://geocoding.geo.census.gov/geocoder/locations/address");
  url.searchParams.set("city", city);
  url.searchParams.set("state", state);
  url.searchParams.set("benchmark", "Public_AR_Current");
  url.searchParams.set("format", "json");
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("Census geocoder error");
  const data = await resp.json();
  const m = data?.result?.addressMatches?.[0]?.coordinates;
  if (!m) throw new Error("No match found");
  return { lat: m.y, lon: m.x };
}

async function geocodeCityToLatLon(query) {
  try {
    return await geocodeOSM(query);
  } catch {
    try {
      return await geocodeCensusOneLine(query);
    } catch {
      const parsed = parseCityState(query);
      if (!parsed) throw new Error("No geocoding match");
      return await geocodeCensusCityState(parsed.city, parsed.state);
    }
  }
}

/* ---------------- NWS forecast + observations + hourly ---------------- */
async function getForecast(lat, lon) {
  const points = await fetch(`https://api.weather.gov/points/${lat},${lon}`, {
    headers: { Accept: "application/geo+json" },
  });
  if (!points.ok) throw new Error("NWS /points failed");
  const pj = await points.json();
  const url = pj?.properties?.forecast;
  if (!url) throw new Error("No forecast URL for that location");
  const f = await fetch(url, { headers: { Accept: "application/geo+json" } });
  if (!f.ok) throw new Error("NWS forecast failed");
  const fj = await f.json();
  return fj?.properties?.periods ?? [];
}

async function getHourly(lat, lon) {
  const points = await fetch(`https://api.weather.gov/points/${lat},${lon}`, {
    headers: { Accept: "application/geo+json" },
  });
  if (!points.ok) throw new Error("NWS /points failed");
  const pj = await points.json();
  const url = pj?.properties?.forecastHourly;
  if (!url) throw new Error("No hourly URL for that location");
  const r = await fetch(url, { headers: { Accept: "application/geo+json" } });
  if (!r.ok) throw new Error("NWS hourly failed");
  const j = await r.json();
  const all = j?.properties?.periods ?? [];
  const now = Date.now();
  return all.filter((p) => new Date(p.startTime).getTime() >= now).slice(0, 24);
}


// NEW: fetch the IANA time zone for a lat/lon from NWS points
async function getNwsTimeZone(lat, lon) {
  const r = await fetch(`https://api.weather.gov/points/${lat},${lon}`, {
    headers: { Accept: "application/geo+json" },
  });
  if (!r.ok) return null;
  const j = await r.json();
  return j?.properties?.timeZone || null; // e.g. "America/Los_Angeles"
}



async function getCurrentObservation(lat, lon) {
  const p = await fetch(`https://api.weather.gov/points/${lat},${lon}`, {
    headers: { Accept: "application/geo+json" },
  });
  if (!p.ok) throw new Error("NWS /points failed for obs");
  const pj = await p.json();
  const stationsUrl = pj?.properties?.observationStations;
  if (!stationsUrl) return null;

  const s = await fetch(stationsUrl, { headers: { Accept: "application/geo+json" } });
  if (!s.ok) return null;
  const sj = await s.json();
  const first = sj?.features?.[0];
  if (!first) return null;

  const stationId =
    first?.properties?.stationIdentifier ||
    (typeof first?.id === "string" ? first.id.split("/").pop() : null);
  if (!stationId) return null;

  const o = await fetch(
    `https://api.weather.gov/stations/${stationId}/observations/latest?require_qc=true`,
    { headers: { Accept: "application/geo+json" } }
  );
  if (!o.ok) return null;
  const oj = await o.json();
  const props = oj?.properties;
  if (!props) return null;

  const tempC = props.temperature?.value;
  const windMs = props.windSpeed?.value;
  const windDirDeg = props.windDirection?.value;
  const text = props.textDescription || props.weather?.[0]?.phenomenon || "—";
  const icon = props.icon || null;
  const ts = props.timestamp;

  const cToF = (c) => (c == null ? null : (c * 9) / 5 + 32);
  const msToMph = (ms) => (ms == null ? null : ms * 2.236936);
  const degToCompass = (d) => {
    if (d == null || isNaN(d)) return "—";
    const dirs = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
    return dirs[Math.round(d / 22.5) % 16];
  };

  return {
    observedAt: ts ? new Date(ts) : null,
    temperatureF: cToF(tempC),
    windMph: msToMph(windMs),
    windDir: degToCompass(windDirDeg),
    text,
    icon,
  };
}

/* pick current period text → fx mode */
function pickCurrentPeriod(periods = []) {
  const now = new Date();
  let cur = periods.find((p) => {
    const s = new Date(p.startTime);
    const e = new Date(p.endTime);
    return s <= now && now < e;
  });
  if (!cur) cur = periods.find((p) => new Date(p.startTime) > now) || periods[0];
  return cur || null;
}

function fxFromConditionText(s = "") {
  const t = s.toLowerCase();
  if (/thunder|storm/.test(t)) return "storm";
  if (/snow|sleet|blizzard/.test(t)) return "snow";
  if (/rain|showers|drizzle/.test(t)) return "rain";
  if (/fog|mist|haze|smoke/.test(t)) return "fog";
  if (/overcast|cloud/.test(t)) return t.includes("partly") || t.includes("mostly") ? "partly" : "clouds";
  if (/clear|sunny|fair/.test(t)) return "sunny";
  if (/wind/.test(t)) return "wind";
  return "default";
}

/* ---------------- Component ---------------- */
export default function WeatherSearch({ className = "", onModeChange = () => {} }) {
  const [q, setQ] = useState("");
  const [periods, setPeriods] = useState(null);
  const [hourly, setHourly] = useState(null);
  const [observation, setObservation] = useState(null);
  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [msg, setMsg] = useState({
    type: "help",
    text: "Tip: try “Apex, NC” or coordinates like “35.7327,-78.8503”.",
  });
  const [locLine, setLocLine] = useState("");
  const [geoUI, setGeoUI] = useState({ showPrecise: false, reason: "" });
  
  const [tz, setTz] = useState(null); // NEW: time zone string for the searched place

  const looksLikeCoord = useMemo(() => !!parseLatLonLoose(q), [q]);

  useEffect(() => {
    (async () => {
      const insecure =
        !window.isSecureContext &&
        location.hostname !== "localhost" &&
        location.hostname !== "127.0.0.1";
      if (insecure) return setGeoUI({ showPrecise: false, reason: "Needs HTTPS or localhost" });
      if (!("geolocation" in navigator)) return setGeoUI({ showPrecise: false, reason: "Not supported" });
      try {
        const p = await navigator.permissions?.query?.({ name: "geolocation" });
        if (p?.state === "denied") {
          return setGeoUI({ showPrecise: false, reason: "Blocked in Site settings" });
        }
      } catch {}
      setGeoUI({ showPrecise: true, reason: "" });
    })();
  }, []);

  function validate() {
    if (!q.trim()) {
      setMsg({ type: "error", text: "Please enter a city or coordinates (lat,lon)." });
      return false;
    }
    if (!looksLikeCoord && q.trim().length < 3) {
      setMsg({ type: "error", text: "City name looks too short." });
      return false;
    }
    return true;
  }

  async function fetchForecastForLatLon(lat, lon, label) {
    setLoading(true);
    setPeriods(null);
    setHourly(null);
    setObservation(null);
    setLocLine("");
    onModeChange("default");
    try {
      lat = +(+lat).toFixed(5);
      lon = +(+lon).toFixed(5);
      setCenter({ lat, lon });   // make center available immediately

      const [fc, hr, obs, tzRes] = await Promise.allSettled([
        getForecast(lat, lon),
        getHourly(lat, lon),
        getCurrentObservation(lat, lon),
        getNwsTimeZone(lat, lon), // NEW
      ]);
      
      
      if (fc.status === "fulfilled") setPeriods(fc.value);
      else setMsg({ type: "error", text: "Failed to fetch forecast." });

      if (hr.status === "fulfilled") setHourly(hr.value);
      if (obs.status === "fulfilled") setObservation(obs.value);

      if (tzRes.status === "fulfilled") setTz(tzRes.value); // NEW

      const cur = fc.status === "fulfilled" ? pickCurrentPeriod(fc.value) : null;
      const desc = (obs.status === "fulfilled" && obs.value?.text)
        ? obs.value.text
        : (cur?.shortForecast || cur?.name || "");
      onModeChange(fxFromConditionText(desc));

      setLocLine(`Showing forecast for ${label ?? "your location"} • lat ${lat}, lon ${lon}`);
      setMsg({ type: "help", text: "" });
    } catch (err) {
      setMsg({ type: "error", text: err?.message || "Failed to fetch weather data." });
      onModeChange("default");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg({ type: "help", text: "" });
    if (!validate()) return;

    const parsed = parseLatLonLoose(q);
    if (parsed) {
      await fetchForecastForLatLon(parsed.lat, parsed.lon, q.trim());
      return;
    }
    try {
      const { lat, lon } = await geocodeCityToLatLon(q.trim());
      await fetchForecastForLatLon(lat, lon, q.trim());
    } catch (err) {
      setMsg({ type: "error", text: err?.message || "Could not geocode that place." });
    }
  }

  async function handleUseMyLocation() {
    setLocating(true);
    setMsg({ type: "help", text: "Requesting your precise location…" });
    try {
      try {
        const p = await navigator.permissions?.query?.({ name: "geolocation" });
        if (p?.state === "denied") {
          setMsg({
            type: "error",
            text: "Location is blocked for this site. Using approximate IP location…",
          });
          const ip = await getApproxLocationFromIP();
          setQ(`${ip.lat.toFixed(3)},${ip.lon.toFixed(3)}`);
          await fetchForecastForLatLon(ip.lat, ip.lon, `${ip.city}, ${ip.region} (approx)`);
          setLocating(false);
          return;
        }
      } catch {}
      try {
        const { lat, lon } = await getDeviceLocation();
        setQ(`${lat.toFixed(5)},${lon.toFixed(5)}`);
        await fetchForecastForLatLon(lat, lon, "device location");
        setLocating(false);
        return;
      } catch (err1) {
        setMsg({
          type: "error",
          text: `${humanizeGeoError(err1)} Using approximate IP location…`,
        });
        const ip = await getApproxLocationFromIP();
        setQ(`${ip.lat.toFixed(3)},${ip.lon.toFixed(3)}`);
        await fetchForecastForLatLon(ip.lat, ip.lon, `${ip.city}, ${ip.region} (approx)`);
      }
    } catch (err) {
      setMsg({ type: "error", text: humanizeGeoError(err) });
    } finally {
      setLocating(false);
    }
  }

  async function handleApproxLocation() {
    setLocating(true);
    setMsg({ type: "help", text: "Using approximate IP location…" });
    try {
      const ip = await getApproxLocationFromIP();
      setQ(`${ip.lat.toFixed(3)},${ip.lon.toFixed(3)}`);
      await fetchForecastForLatLon(ip.lat, ip.lon, `${ip.city}, ${ip.region} (approx)`);
    } catch {
      setMsg({ type: "error", text: "IP-based location failed. Please enter a city manually." });
    } finally {
      setLocating(false);
    }
  }

  useEffect(() => {
    const btns = document.querySelectorAll(".gsap-btn");
    btns.forEach((btn) => {
      const enter = () => gsap.to(btn, { scale: 1.04, duration: 0.18, ease: "power2.out" });
      const leave = () => gsap.to(btn, { scale: 1, duration: 0.18, ease: "power2.out" });
      btn.addEventListener("mouseenter", enter);
      btn.addEventListener("mouseleave", leave);
    });
    return () => btns.forEach((btn) => btn.replaceWith(btn.cloneNode(true)));
  }, []);

  return (
    <div className={className}>
      <form className="weather-search" onSubmit={onSubmit} noValidate>
        <input
          className={`weather-input ${msg.type === "error" ? "is-invalid" : ""}`}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (msg.type !== "help") setMsg({ type: "help", text: "" });
          }}
          placeholder="Enter city (e.g., Apex, NC) or lat,lon"
          aria-label="City or coordinates"
          autoComplete="off"
        />
        <button className="btn btn-primary gsap-btn" type="submit" disabled={loading}>
          {loading ? "Loading…" : "Get Weather"}
        </button>

        {geoUI.showPrecise ? (
          <button
            className="btn btn-ghost gsap-btn"
            type="button"
            disabled={loading || locating}
            onClick={handleUseMyLocation}
            title="Uses your device GPS/Wi-Fi location"
          >
            {locating ? "Locating…" : "Use my location"}
          </button>
        ) : (
          <button
            className="btn btn-ghost gsap-btn"
            type="button"
            disabled={loading || locating}
            onClick={handleApproxLocation}
            title={geoUI.reason || "Approximate by IP"}
          >
            {locating ? "Locating…" : "Use approximate location"}
          </button>
        )}

        <div className={`helper ${msg.type === "error" ? "error" : ""}`}>{msg.text || " "}</div>
      </form>

      {locLine && <div className="locline">{locLine}</div>}

      {loading && (
        <div className="forecast-single" aria-busy="true">
          <div className="forecast-card forecast-card--xl skel" />
        </div>
      )}

      {!loading && periods && (
        <WeatherResult
          key={center ? `${center.lat},${center.lon}` : "nocenter"}  // force clean remount per location
          periods={periods}
          observation={observation}
          hourly={hourly}
          center={center}
          timeZone={tz}
        />
      )}
    </div>
  );
}
