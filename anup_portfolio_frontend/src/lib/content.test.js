import { describe, expect, it } from "vitest";
import { diffContent, mergeContent, sameContent } from "./content";
import { DEFAULT_CONTENT } from "../data/content";

const DEFAULTS = { SITE: { email: "a@b.co", role: "Analyst" }, LIST: [{ id: 1 }, { id: 2 }] };

describe("diffContent", () => {
  it("saves nothing when nothing changed, whatever the key order", () => {
    expect(diffContent(DEFAULTS, { LIST: [{ id: 1 }, { id: 2 }], SITE: { role: "Analyst", email: "a@b.co" } })).toEqual({});
    expect(diffContent(DEFAULT_CONTENT, structuredClone(DEFAULT_CONTENT))).toEqual({});
  });

  it("saves only the changed field of an object, but the whole of a changed list", () => {
    const draft = { SITE: { email: "a@b.co", role: "Engineer" }, LIST: [{ id: 2 }, { id: 1 }] };
    expect(diffContent(DEFAULTS, draft)).toEqual({ SITE: { role: "Engineer" }, LIST: [{ id: 2 }, { id: 1 }] });
  });

  it("drops sections the site no longer has", () => {
    expect(diffContent(DEFAULTS, { ...DEFAULTS, OLD: [1] })).toEqual({});
  });

  it("round-trips through mergeContent, including an emptied list", () => {
    const draft = { SITE: { email: "x@y.co", role: "Analyst" }, LIST: [] };
    expect(mergeContent(DEFAULTS, diffContent(DEFAULTS, draft))).toEqual(draft);
  });
});

it("sameContent does not confuse missing and undefined-ish values", () => {
  expect(sameContent({ a: 1 }, { b: 1 })).toBe(false);
  expect(sameContent([], {})).toBe(false);
  expect(sameContent(null, {})).toBe(false);
});
