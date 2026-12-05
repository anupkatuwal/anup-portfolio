// src/components/Hero.jsx — `> whoami` (DESIGN.md §5.2). Copy comes from SITE
// in content.js; scripts/prerender-home.mjs renders the same markup.
import React from "react";
import { SqlConsole } from "./SqlConsole";
import { CopyEmailButton } from "./CopyEmailButton";
import { useContent } from "../context/ContentContext";

export function Hero() {
  const { SITE = {} } = useContent();

  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div className="hero-main">
          <p className="label">&gt; whoami</p>
          <h1 className="hero-name">{SITE.name}</h1>
          <p className="hero-lead">{SITE.lead}</p>

          <SqlConsole console={SITE.console} />
          {SITE.valueNote && <p className="hero-value">{SITE.valueNote}</p>}

          <div className="hero-actions">
            <a href="#work" className="btn btn-primary">View work</a>
            <a href={SITE.cvUrl} className="btn btn-secondary" target="_blank" rel="noreferrer">
              Download CV
            </a>
            <CopyEmailButton />
          </div>
        </div>

        {/* Not the LCP element (the lead text is), so no high priority: on a
            slow connection it would take bandwidth from the text's font. */}
        <picture className="hero-photo">
          <source
            type="image/webp"
            srcSet="/portrait-240.webp 240w, /portrait-400.webp 400w, /portrait.webp 608w"
            sizes="(max-width: 767px) 120px, (max-width: 1023px) 30vw, 350px"
          />
          <img src="/profile.jpg" alt={`${SITE.name}, portrait`} width="608" height="760" decoding="async" />
        </picture>
      </div>
    </section>
  );
}
