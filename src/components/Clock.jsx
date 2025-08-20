import { useEffect, useMemo, useState } from "react";

export default function Clock() {
  const formatter = useMemo(() => new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "America/New_York",
    timeZoneName: "short"
  }), []);

  const [now, setNow] = useState(() => formatter.format(new Date()));

  useEffect(() => {
    const id = setInterval(() => setNow(formatter.format(new Date())), 1000);
    return () => clearInterval(id);
  }, [formatter]);

  return (
    <div className="clock" aria-live="polite" title="Local time (America/New_York)">
      <span className="dot" aria-hidden="true" />
      <span>{now}</span>
    </div>
  );
}
