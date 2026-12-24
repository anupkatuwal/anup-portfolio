// src/entry-server.jsx — build-time render of the public pages. The build
// bundles this with `vite build --ssr`, and scripts/prerender-*.mjs call
// render() to put the real React markup into dist/*.html. main.jsx then
// hydrates that markup instead of replacing it, so the first paint is the
// final paint (and crawlers get exactly what visitors see).
/* eslint react-refresh/only-export-components: off -- runs only in Node at build time */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import Research from "./pages/Research";
import { ContentProvider } from "./context/ContentContext";

// Build scripts read the content from here, so they match the rendered markup.
export { BUILD_CONTENT } from "./data/buildContent";

export function render(path) {
  const page = path === "/research" ? <Research /> : <App />;
  return renderToString(
    <StrictMode>
      <ContentProvider>{page}</ContentProvider>
    </StrictMode>
  );
}
