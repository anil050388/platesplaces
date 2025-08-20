import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

export default function BrandRotator() {
  const el = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray(el.current.querySelectorAll("span"));
      gsap.set(words.slice(1), { autoAlpha: 0, y: 10 });
      let i = 0;
      gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
        .call(() => {
          const cur = words[i % words.length];
          const nxt = words[(i + 1) % words.length];
          gsap.to(cur, { autoAlpha: 0, y: -10, duration: 0.35, ease: "power2.in" });
          gsap.fromTo(nxt, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" });
          i++;
        })
        .to({}, { duration: 2.2 });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div className="brand-rotator" ref={el} aria-live="polite" style={{
      display:"inline-flex",
      minHeight:18,
      gap:6,
      opacity:.9,
      fontSize:12,
      letterSpacing:".4px"
    }}>
      <span>Food</span>
      <span>Places</span>
      <span>Health</span>
      <span>Hygiene</span>
    </div>
  );
}
