// src/components/CertificationsSection.jsx — `05 / certifications`.
// Cards come from COURSES (src/data/certifications.js, editable in /admin),
// newest first, with a Coursera / Other filter. A button only renders when
// its link exists — nothing here makes up a URL.
import React, { useState } from "react";
import { Section } from "./Section";
import { useContent } from "../context/ContentContext";
import { filterCourses, formatMonth, isValidLink, platformGroup, sortCourses } from "../lib/courses";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "coursera", label: "Coursera" },
  { id: "other", label: "Other" },
];

const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };
const INITIAL_COURSES = 4;

function StatusBadge({ status }) {
  const done = status === "completed";
  return (
    <span className={`status-badge ${done ? "status-badge--done" : "status-badge--progress"}`}>
      {done ? "Completed" : "In progress"}
    </span>
  );
}

function CourseCard({ c, hidden = false }) {
  const date = formatMonth(c.date);
  const parts = (c.parts || []).filter((p) => p && p.name);
  const meta = [c.provider, c.provider?.includes(c.platform) ? null : c.platform].filter(Boolean).join(" · ");

  return (
    <article className="card course" aria-labelledby={`course-${c.id}`} hidden={hidden}>
      <div className="course-top">
        <StatusBadge status={c.status} />
        {date && (
          <span className="course-date">
            <span className="visually-hidden">{c.status === "completed" ? "Completed " : "Last course completed "}</span>
            {date}
          </span>
        )}
      </div>

      <h3 id={`course-${c.id}`} className="course-title">{c.name}</h3>
      <p className="course-meta">{meta}</p>
      {c.instructor && <p className="course-meta">Instructor: {c.instructor}</p>}
      {c.duration && <p className="course-meta">{c.duration}</p>}

      {c.progress?.total > 0 && (
        <p className="course-progress">
          {c.progress.done} of {c.progress.total} courses completed
          <span className="progress-track" aria-hidden="true">
            <span className="progress-fill" style={{ width: `${Math.min(100, (c.progress.done / c.progress.total) * 100)}%` }} />
          </span>
        </p>
      )}

      {c.topics?.length > 0 && (
        <ul className="chips" aria-label={`Topics covered in ${c.name}`}>
          {c.topics.map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
      )}

      {parts.length > 0 && (
        <details className="course-parts">
          <summary>Individual course certificates ({parts.length})</summary>
          <ul>
            {parts.map((p) => (
              <li key={p.name}>
                <span>{p.name}</span>
                {formatMonth(p.date) && <span className="course-date"> · {formatMonth(p.date)}</span>}
                {isValidLink(p.verifyUrl) && (
                  <>
                    {" "}
                    <a className="link" href={p.verifyUrl} {...NEW_TAB} aria-label={`Verify ${p.name} certificate (opens in new tab)`}>
                      verify ↗
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      {(isValidLink(c.verifyUrl) || isValidLink(c.syllabusUrl)) && (
        <div className="course-actions">
          {isValidLink(c.verifyUrl) && (
            <a className="btn btn-secondary" href={c.verifyUrl} {...NEW_TAB} aria-label={`Verify ${c.name} certificate (opens in new tab)`}>
              Verify certificate ↗
            </a>
          )}
          {isValidLink(c.syllabusUrl) && (
            <a className="btn btn-secondary" href={c.syllabusUrl} {...NEW_TAB} aria-label={`View ${c.name} syllabus (opens in new tab)`}>
              View syllabus ↗
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function CertificationsSection() {
  const { COURSES = [] } = useContent();
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(false);
  if (!COURSES.length) return null;

  const sorted = sortCourses(COURSES);
  const visible = filterCourses(sorted, filter);
  // Newest first; the rest stay in the markup (for crawlers) but hidden until
  // "Show all" is pressed.
  const collapsible = visible.length > INITIAL_COURSES;
  const shown = expanded || !collapsible ? visible.length : INITIAL_COURSES;
  const count = (id) => (id === "all" ? sorted.length : sorted.filter((c) => platformGroup(c) === id).length);

  return (
    <Section id="certifications" index="05" label="certifications" title="Certifications & training">
      <div className="course-filter" role="group" aria-label="Filter courses by platform" data-reveal>
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="filter-btn"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label} <span className="filter-count">{count(f.id)}</span>
          </button>
        ))}
      </div>
      <p className="visually-hidden" aria-live="polite">{shown} of {visible.length} courses shown</p>
      <div id="course-grid" className="course-grid" data-reveal>
        {visible.map((c, i) => <CourseCard key={c.id} c={c} hidden={i >= shown} />)}
      </div>
      {collapsible && (
        <div className="course-more">
          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={expanded}
            aria-controls="course-grid"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Show fewer" : `Show all (${visible.length})`}
          </button>
        </div>
      )}
    </Section>
  );
}
