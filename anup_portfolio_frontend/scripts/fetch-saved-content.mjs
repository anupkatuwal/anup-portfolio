// First build step. With BUILD_WITH_SAVED_CONTENT=1 it downloads the content
// saved in /admin to .saved-content.json, and the build prerenders that instead
// of the plain defaults. Pair it with DEPLOY_HOOK_URL so each save rebuilds.
// Off by default; if the API can't be reached the build uses the defaults.
import { rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE_URL = (process.env.VITE_SITE_URL || "https://anup-katuwal.com.np").replace(/\/+$/, "");
const file = fileURLToPath(new URL("../.saved-content.json", import.meta.url));

rmSync(file, { force: true });
if (process.env.BUILD_WITH_SAVED_CONTENT === "1") {
  try {
    // The query string skips the CDN's copy, which can be older than the save
    // that triggered this build.
    const res = await fetch(`${SITE_URL}/api/content?build=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const saved = await res.json();
    writeFileSync(file, JSON.stringify(saved));
    console.log(`saved-content: building with ${Object.keys(saved).length} saved section(s)`);
  } catch (err) {
    console.warn(`saved-content: ${err.message} — building with the defaults`);
  }
}
