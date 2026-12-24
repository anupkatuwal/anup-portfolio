// src/context/ContentContext.jsx
// Provides the site content to every section. Starts from the content the page
// was built with (so the first paint is instant and the site never blanks),
// then switches to whatever is saved in the API. A failed fetch is a no-op.
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_CONTENT } from "../data/content";
import { BUILD_CONTENT } from "../data/buildContent";
import { apiFetch } from "../lib/api";
import { mergeContent, sameContent } from "../lib/content";

const ContentContext = createContext(BUILD_CONTENT);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(BUILD_CONTENT);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/content")
      .then((stored) => {
        if (cancelled || !stored || typeof stored !== "object") return;
        // Overlay saved sections on the defaults, not on the build-time copy, so
        // a section that was reset since the last build goes back to its default.
        const next = mergeContent(DEFAULT_CONTENT, stored);
        setContent((prev) => (sameContent(prev, next) ? prev : next));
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
