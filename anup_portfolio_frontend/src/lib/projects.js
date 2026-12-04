// src/lib/projects.js — presentation helpers shared by the Work section and
// the build-time pages (scripts/prerender-*.mjs).

// A project's own description, cut to its first sentence.
export function firstSentence(text = "") {
  const t = String(text).replace(/\s+/g, " ").trim();
  const m = t.match(/^.*?[.!?](?=\s|$)/);
  return m ? m[0] : t;
}

// A "live" URL on Upwork is a service listing, not a running demo.
export function liveLinkLabel(url = "") {
  try {
    const host = new URL(url).hostname;
    if (host === "upwork.com" || host.endsWith(".upwork.com")) return "Upwork service";
  } catch {
    /* relative or malformed URL — fall through */
  }
  return "Live";
}

const isTodo = (v) => !v || /^\s*TODO\b/i.test(String(v));

// Joins PROJECTS (title, links, tech) with PROJECT_NOTES (tag, problem,
// outcome) by id. PROJECTS sets the order — the order chosen in /admin — and
// the first project is the featured card. A note field left as "TODO" falls
// back to the project's own text rather than showing "TODO".
export function workItems(projects = [], notes = []) {
  const notesById = new Map(notes.map((n) => [n.id, n]));
  const ordered = projects.map((p) => ({ ...p, note: notesById.get(p.id) || {} }));
  return ordered.map((p) => ({
    id: p.id,
    title: p.title,
    tag: isTodo(p.note.tag) ? "" : p.note.tag,
    problem: isTodo(p.note.problem) ? firstSentence(p.description) : p.note.problem,
    approach: isTodo(p.note.approach) ? "" : p.note.approach,
    outcome: isTodo(p.note.outcome) ? p.metric || "" : p.note.outcome,
    category: WORK_FILTERS.some((f) => f.id === p.note.category) ? p.note.category : "",
    aiBuilt: p.note.aiBuilt === true,
    screenshot: isTodo(p.note.screenshot) ? "" : p.note.screenshot,
    screenshotAlt: p.note.screenshotAlt || `Screenshot of ${p.title}`,
    stack: p.tech || [],
    code: p.github || "",
    live: p.live || "",
    paper: isTodo(p.note.paper) ? "" : p.note.paper,
    stats: p.note.stats || [],
  }));
}

// Work-section filter tabs. "all" is implied; the tabs only show once there
// are enough projects to need them.
export const WORK_FILTERS = [
  { id: "analytics", label: "Analytics" },
  { id: "ml", label: "ML & Research" },
  { id: "automation", label: "Automation" },
];
export const MIN_PROJECTS_FOR_FILTERS = 5;

export function filterWork(items, filter) {
  return filter === "all" ? items : items.filter((p) => p.category === filter);
}
