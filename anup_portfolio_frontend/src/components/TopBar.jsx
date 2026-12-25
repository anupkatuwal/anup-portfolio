// src/components/TopBar.jsx — sticky top bar (DESIGN.md §5.1): handle,
// section links, the ⌘K chip, theme toggle and a 1px scroll
// progress line. Below 768px the links give way to a search button (the
// command palette) and a menu button (a plain list of the same links).
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { openPalette } from "./CommandPalette";
import { NAV_LINKS, sectionHref } from "../lib/nav";
import { useContent } from "../context/ContentContext";

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
const noSubscribe = () => () => {};
// "Ctrl K" in the build-time render and during hydration, then the real one.
const shortcutLabel = () => (isMac() ? "⌘K" : "Ctrl K");

export function TopBar({ path = "/" }) {
  const { SITE = {} } = useContent();
  const isHome = path === "/";
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const shortcut = useSyncExternalStore(noSubscribe, shortcutLabel, () => "Ctrl K");
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef(null);
  const menuButtonRef = useRef(null);

  // Scrolled state + progress line, batched into one frame per scroll.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const headerRef = useRef(null);
  const mobileNavRef = useRef(null);

  // Escape or tapping outside closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const onPointerDown = (e) => {
      if (headerRef.current?.contains(e.target) || mobileNavRef.current?.contains(e.target)) return;
      setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  // Highlight the section in the middle of the viewport.
  useEffect(() => {
    if (!isHome || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    NAV_LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  const MenuIcon = menuOpen ? X : Menu;

  return (
    <>
      <header ref={headerRef} className={`topbar${scrolled ? " is-scrolled" : ""}`}>
        <div className="container topbar-inner">
          <a href={isHome ? "#top" : "/"} className="brand">
            {SITE.handle || "anup.katuwal"}
          </a>

          <nav className="topbar-nav" aria-label="Main navigation">
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    className="nav-link"
                    href={sectionHref(l.id, isHome)}
                    {...(active === l.id ? { "aria-current": "location" } : {})}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="kbd-chip"
              onClick={openPalette}
              aria-label="Open command palette"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <kbd>{shortcut}</kbd>
            </button>
            <button
              type="button"
              className="icon-btn only-mobile"
              onClick={() => {
                setMenuOpen(false);
                openPalette();
              }}
              aria-label="Search"
            >
              <Search size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              className="icon-btn only-mobile"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "mobile-nav" : undefined}
            >
              <MenuIcon size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
        <span ref={progressRef} className="scroll-progress" aria-hidden="true" />
      </header>
      {menuOpen && (
        <nav ref={mobileNavRef} id="mobile-nav" className="mobile-nav open" aria-label="Mobile navigation">
          <ul className="container">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a className="nav-link" href={sectionHref(l.id, isHome)} onClick={() => setMenuOpen(false)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
