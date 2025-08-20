import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import PlatesPlacesLogo from "./PlatesPlacesLogo.jsx";
import "./header.css";

export default function Header() {
  const root = useRef(null);
  const brand = useRef(null);
  const desktopNav = useRef(null);
  const drawer = useRef(null);
  const drawerNav = useRef(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(brand.current, { y: -20, opacity: 0, duration: 0.45 })
        .from(desktopNav.current?.children || [], {
          y: -14, opacity: 0, stagger: 0.08, duration: 0.35
        }, "-=0.2");
    }, root);
    return () => ctx.revert();
  }, []);

  const toggleDrawer = () => {
    setOpen(prev => {
      const next = !prev;
      const h = next ? drawerNav.current.scrollHeight : 0;
      gsap.to(drawer.current, { height: h, duration: 0.35, ease: "power2.out" });
      if (next) {
        gsap.fromTo(
          drawerNav.current.children,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.3, stagger: 0.06, ease: "power2.out" }
        );
      }
      return next;
    });
  };

  return (
    <header className="header" ref={root}>
      <div className="header-inner">
        {/* Brand goes to home from ANY page */}
        <Link to="/" className="brand" ref={brand} aria-label="PlatesPlaces Plus Home">
          <PlatesPlacesLogo size={36} showHealth />
          <div className="brand-title">
            PlatesPlaces
            <span className="brand-plus" aria-hidden="true">+</span>
            <span className="visually-hidden"> Plus</span>
          </div>
        </Link>

        {/* Desktop nav pinned right */}
        <nav className="nav" ref={desktopNav} aria-label="Primary">
          {/* Always navigates to "/" */}
          <Link to="/">Home</Link>
          {/* Contact: goes to "/" with hash; see note below */}
          <Link to="/#contact">Contact</Link>
        </nav>

        {/* Burger for ≤900px */}
        <button
          className="burger"
          aria-label="Menu"
          aria-controls="pp-drawer"
          aria-expanded={open}
          onClick={toggleDrawer}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="6" width="18" height="2" rx="1" fill="currentColor" />
            <rect x="3" y="11" width="18" height="2" rx="1" fill="currentColor" />
            <rect x="3" y="16" width="18" height="2" rx="1" fill="currentColor" />
          </svg>
        </button>
      </div>

      {/* Mobile/Tablet drawer */}
      <div id="pp-drawer" className="drawer" ref={drawer} style={{ height: 0 }}>
        <nav className="drawer-nav" ref={drawerNav} aria-label="Mobile">
          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/#contact" onClick={() => setOpen(false)}>Contact</Link>
        </nav>
      </div>
    </header>
  );
}
