// The homepage describes itself in five places (meta, Open Graph, Twitter and
// twice in JSON-LD). They should say the same thing.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const html = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../index.html"), "utf8");
const doc = new DOMParser().parseFromString(html, "text/html");
const meta = (name) => doc.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute("content");
const page = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);

test("title and description match across meta, Open Graph, Twitter and JSON-LD", () => {
  expect([meta("og:title"), meta("twitter:title"), page.name]).toEqual(Array(3).fill(doc.title));
  expect([meta("og:description"), meta("twitter:description"), page.description, page.mainEntity.description])
    .toEqual(Array(4).fill(meta("description")));
});
