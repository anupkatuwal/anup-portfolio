// src/lib/courses.js — pure helpers for the certifications section.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2024-07" -> "Jul 2024"; anything else -> "".
export function formatMonth(ym) {
  const m = /^(\d{4})-(\d{2})$/.exec(ym || "");
  if (!m) return "";
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? `${MONTHS[month - 1]} ${m[1]}` : "";
}

// A link counts only if it is a non-empty string.
export const hasLink = (url) => typeof url === "string" && url.trim() !== "";

// Internal files (e.g. "/cert.pdf") open in a new tab too, but need no host.
// "//host" and "/\\host" are other sites, so they don't count as internal.
export const isValidLink = (url) => hasLink(url) && /^(https:\/\/|\/(?![/\\]))/.test(url) && !/\s/.test(url);

// "Coursera" vs everything else, for the filter.
export const platformGroup = (course) => (course.platform === "Coursera" ? "coursera" : "other");

// Newest first by `date` ("YYYY-MM" sorts as text). Undated courses go last,
// keeping their original order.
export function sortCourses(courses) {
  return courses
    .map((c, i) => ({ c, i }))
    .sort((a, b) => {
      const da = a.c.date || "";
      const db = b.c.date || "";
      if (da && !db) return -1;
      if (!da && db) return 1;
      if (da !== db) return da < db ? 1 : -1;
      return a.i - b.i;
    })
    .map(({ c }) => c);
}

export function filterCourses(courses, group) {
  return group === "all" ? courses : courses.filter((c) => platformGroup(c) === group);
}
