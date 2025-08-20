import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

export default function Hello() {
  const containerRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }});
      tl.from(titleRef.current, { y: 40, opacity: 0, skewY: 4, duration: 0.9 })
        .from(subtitleRef.current, { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .to(titleRef.current, { textShadow: "0 0 16px rgba(255,255,255,0.7)", duration: 0.6 }, "-=0.6");

      gsap.to(containerRef.current, {
        y: 6, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      <h1 ref={titleRef} className="title">Hello, World!</h1>
      <p ref={subtitleRef} className="subtitle">
        React • GSAP • Glass UI • Health-ready branding
      </p>
    </div>
  );
}
