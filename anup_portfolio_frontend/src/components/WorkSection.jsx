// src/components/WorkSection.jsx — `02 / work` (DESIGN.md §5.7). Cards join
// PROJECTS with PROJECT_NOTES and read Problem → Approach → Outcome; the first
// card under "All" is the featured, full-width one. Filter tabs appear once
// there are enough projects (MIN_PROJECTS_FOR_FILTERS).
import React, { useState } from "react";
import { Section } from "./Section";
import { ScreenshotModal } from "./ScreenshotModal";
import { useContent } from "../context/ContentContext";
import { MIN_PROJECTS_FOR_FILTERS, WORK_FILTERS, filterWork, liveLinkLabel, workItems } from "../lib/projects";

function ProjectCard({ p, featured }) {
  const links = [
    p.code && { href: p.code, label: "Code" },
    p.live && { href: p.live, label: liveLinkLabel(p.live) },
    p.paper && { href: p.paper, label: "Paper", internal: p.paper.startsWith("/") },
  ].filter(Boolean);
  const steps = [
    ["Problem", p.problem],
    ["Approach", p.approach],
    ["Outcome", p.outcome],
  ].filter(([, text]) => text);

  return (
    <article className={`card project${featured ? " project--featured" : ""}`}>
      <div className="project-body">
        <div className="project-top">
          <h3 className="project-title"><a href={`/projects/${p.id}`}>{p.title}</a></h3>
          {p.tag && <span className="tag-chip">{p.tag}</span>}
        </div>
        {p.aiBuilt && <p className="project-ai">built with AI coding tools</p>}
        {steps.length > 0 && (
          <dl className="project-steps">
            {steps.map(([label, text]) => (
              <div key={label} className="project-step">
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.stack.length > 0 && (
          <ul className="chips" aria-label="Stack">
            {p.stack.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
        )}
        {(links.length > 0 || p.screenshot) && (
          <ul className="project-links">
            {p.screenshot && (
              <li>
                <ScreenshotModal src={p.screenshot} alt={p.screenshotAlt} title={p.title} />
              </li>
            )}
            {links.map((l) => (
              <li key={l.label}>
                <a
                  className="link"
                  href={l.href}
                  {...(l.internal ? {} : { target: "_blank", rel: "noreferrer" })}
                >
                  {l.label}<span className="visually-hidden"> — {p.title}</span> ↗
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {featured && p.stats.length > 0 && (
        <dl className="project-stats">
          {p.stats.map((s) => (
            <div key={s.label} className="stat">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}

export function WorkSection() {
  const { PROJECTS = [], PROJECT_NOTES = [] } = useContent();
  const [filter, setFilter] = useState("all");
  const items = workItems(PROJECTS, PROJECT_NOTES);
  const showFilters = items.length >= MIN_PROJECTS_FOR_FILTERS;
  const active = showFilters ? filter : "all";
  const visible = filterWork(items, active);
  const tabs = [{ id: "all", label: "All" }, ...WORK_FILTERS];
  const count = (id) => filterWork(items, id).length;

  return (
    <Section id="work" index="02" label="work" title="Selected work">
      {showFilters && (
        <>
          <div className="course-filter" role="group" aria-label="Filter projects by type" data-reveal>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className="filter-btn"
                aria-pressed={active === t.id}
                onClick={() => setFilter(t.id)}
              >
                {t.label} <span className="filter-count">{count(t.id)}</span>
              </button>
            ))}
          </div>
          <p className="visually-hidden" aria-live="polite">{visible.length} projects shown</p>
        </>
      )}
      <div className="work-grid" data-reveal-group>
        {visible.map((p, i) => <ProjectCard key={p.id} p={p} featured={active === "all" && i === 0} />)}
      </div>
    </Section>
  );
}
