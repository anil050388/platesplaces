import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import "./weather.css";

/**
 * mode: "sunny" | "partly" | "clouds" | "rain" | "snow" | "fog" | "storm" | "wind" | "default"
 * Renders an animated background scene behind the card.
 */
export default function SkyFX({ mode = "default" }) {
  const ref = useRef(null);
  const tlRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Clear previous scene
    tlRef.current?.kill();
    el.innerHTML = "";

    const tl = gsap.timeline({ defaults: { ease: "none" } });
    tlRef.current = tl;

    const make = (cls, style = {}) => {
      const d = document.createElement("div");
      d.className = cls;
      Object.assign(d.style, style);
      el.appendChild(d);
      return d;
    };

    const makeCloud = (scale = 1, top = "20%", left = "-30%") => {
      const c = make("fx-cloud", { transform: `scale(${scale})`, top, left });
      tl.to(c, { xPercent: 160, duration: 60 / scale, repeat: -1 }, 0);
      return c;
    };

    // base subtle stars / dust for night-ish scenes (very low opacity)
    if (["snow", "clouds", "partly", "storm", "fog", "wind", "default"].includes(mode)) {
      for (let i = 0; i < 30; i++) {
        const s = make("fx-star", {
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          opacity: 0.06 + Math.random() * 0.06,
          transform: `scale(${0.5 + Math.random() * 0.8})`,
        });
        tl.to(s, { opacity: "+=0.1", duration: 2, yoyo: true, repeat: -1, delay: Math.random() * 3 }, 0);
      }
    }

    if (mode === "sunny" || mode === "partly") {
      const sun = make("fx-sun");
      // spinning rays
      tl.to(sun, { rotate: 360, duration: 30, repeat: -1 }, 0);
    }

    if (mode === "partly" || mode === "clouds" || mode === "wind" || mode === "storm" || mode === "rain") {
      makeCloud(1.1, "18%", "-30%");
      makeCloud(0.9, "28%", "-40%");
      makeCloud(0.7, "10%", "-20%");
    }

    if (mode === "wind") {
      // little swirls
      for (let i = 0; i < 6; i++) {
        const w = make("fx-wind", { top: `${20 + Math.random() * 60}%`, left: `${-20 - Math.random() * 40}%` });
        tl.to(w, { xPercent: 180, duration: 14 + Math.random() * 8, repeat: -1 }, 0);
      }
    }

    if (mode === "rain" || mode === "storm") {
      // rain
      for (let i = 0; i < 90; i++) {
        const d = make("fx-drop", {
          left: `${Math.random() * 100}%`,
          top: `${-10 + Math.random() * 10}%`,
        });
        tl.fromTo(
          d,
          { yPercent: -10 },
          {
            yPercent: 120,
            duration: 1.2 + Math.random() * 0.6,
            repeat: -1,
            delay: Math.random() * 1.2,
          },
          0
        );
      }
    }

    if (mode === "snow") {
      for (let i = 0; i < 80; i++) {
        const f = make("fx-flake", {
          left: `${Math.random() * 100}%`,
          top: `${-10 + Math.random() * 10}%`,
          transform: `scale(${0.6 + Math.random() * 0.8})`,
        });
        tl.fromTo(
          f,
          { yPercent: -10, x: 0, rotate: 0 },
          {
            yPercent: 120,
            x: "+=" + (Math.random() < 0.5 ? -40 : 40),
            rotate: "+=" + (Math.random() < 0.5 ? -90 : 90),
            duration: 4 + Math.random() * 3,
            repeat: -1,
            delay: Math.random() * 1.5,
          },
          0
        );
      }
    }

    if (mode === "fog") {
      for (let i = 0; i < 3; i++) {
        const fog = make("fx-fog", { top: `${50 + i * 12}%`, left: "-40%" });
        tl.to(fog, { xPercent: 120, duration: 30 + i * 6, repeat: -1, yoyo: true }, 0);
      }
    }

    if (mode === "storm") {
      // occasional lightning
      const flash = make("fx-flash");
      tl.fromTo(
        flash,
        { opacity: 0 },
        {
          opacity: 0.9,
          duration: 0.08,
          repeat: -1,
          yoyo: true,
          repeatDelay: 2.4,
          delay: 1,
        },
        0
      );
    }

    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
    };
  }, [mode]);

  return <div ref={ref} className={`fx-layer fx-${mode}`} />;
}
