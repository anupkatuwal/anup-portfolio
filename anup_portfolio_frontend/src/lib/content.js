// src/lib/content.js — how saved content (/api/content) and the defaults in
// data/content.js combine. mergeContent() lays saved content over the defaults
// for the page; diffContent() is its inverse, used by /admin to save only what
// differs. An untouched section is never stored, so it keeps following
// content.js as that file changes.

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Saved sections replace the defaults, except plain-object sections (SITE,
// RESEARCH…), which merge field by field: a field added to content.js after
// the admin last saved (e.g. SITE.emails) still shows up. Sections the site
// doesn't have, or of the wrong type, are ignored.
export function mergeContent(defaults, stored) {
  const out = { ...defaults };
  if (!isPlainObject(stored)) return out;
  for (const [key, value] of Object.entries(stored)) {
    if (!Object.hasOwn(defaults, key)) continue;
    if (isPlainObject(defaults[key])) {
      if (isPlainObject(value)) out[key] = { ...defaults[key], ...value };
    } else if (Array.isArray(value) === Array.isArray(defaults[key])) {
      out[key] = value;
    }
  }
  return out;
}

export function sameContent(a, b) {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => sameContent(v, b[i]));
  }
  if (!isPlainObject(a) || !isPlainObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && sameContent(a[k], b[k]));
}

// Only what differs from the defaults: whole lists, single fields of objects.
export function diffContent(defaults, draft) {
  const out = {};
  for (const [key, base] of Object.entries(defaults)) {
    if (!Object.hasOwn(draft, key) || sameContent(draft[key], base)) continue;
    out[key] =
      isPlainObject(base) && isPlainObject(draft[key])
        ? Object.fromEntries(
            Object.entries(draft[key]).filter(([k, v]) => !Object.hasOwn(base, k) || !sameContent(v, base[k])),
          )
        : draft[key];
  }
  return out;
}
