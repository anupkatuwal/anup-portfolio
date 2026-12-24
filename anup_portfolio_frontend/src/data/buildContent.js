/* global __SAVED_CONTENT__ */
// The content this build was made with: the defaults, plus whatever was saved
// in /admin at build time if BUILD_WITH_SAVED_CONTENT is on (scripts/
// fetch-saved-content.mjs; vite.config.js injects the constant, {} otherwise).
import { DEFAULT_CONTENT } from "./content";
import { mergeContent } from "../lib/content";

export const BUILD_CONTENT = mergeContent(DEFAULT_CONTENT, __SAVED_CONTENT__);
