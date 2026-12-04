// src/context/ContentContext.jsx
// Provides the site content to every section. Starts from the bundled
// DEFAULT_CONTENT (so the first paint is instant and the site never blanks),
// then overlays whatever is saved in the API. A failed/empty fetch is a no-op.
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_CONTENT } from "../data/content";
import { apiFetch } from "../lib/api";

const ContentContext = createContext(DEFAULT_CONTENT);

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Saved sections replace the defaults, except plain-object sections (SITE,
// RESEARCH, INTERESTS…), which merge field by field: a field added to
// content.js after the admin last saved (e.g. SITE.emails) still shows up.
// eslint-disable-next-line react-refresh/only-export-components
export function mergeContent(defaults, stored) {
  const out = { ...defaults };
  for (const [key, value] of Object.entries(stored)) {
    out[key] = isPlainObject(value) && isPlainObject(defaults[key]) ? { ...defaults[key], ...value } : value;
  }
  return out;
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_CONTENT);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/content")
      .then((stored) => {
        if (cancelled || !stored || typeof stored !== "object") return;
        if (Object.keys(stored).length === 0) return; // nothing saved yet
        // Overlay saved sections on top of defaults; missing sections fall back.
        setContent((prev) => mergeContent(prev, stored));
      })
      .catch(() => {
        /* offline / DB down — keep bundled defaults */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ContentContext.Provider value={content}>
      {children}
    </ContentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent() {
  return useContext(ContentContext);
}
