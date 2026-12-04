import { describe, expect, it } from "vitest";
import { filterCourses, formatMonth, hasLink, isValidLink, sortCourses } from "./courses";
import { COURSES } from "../data/certifications";

describe("formatMonth", () => {
  it("formats YYYY-MM", () => expect(formatMonth("2024-07")).toBe("Jul 2024"));
  it("returns empty for missing or bad input", () => {
    expect(formatMonth("")).toBe("");
    expect(formatMonth("2024-13")).toBe("");
    expect(formatMonth(undefined)).toBe("");
  });
});

describe("sortCourses", () => {
  it("puts newest first and undated last, stable", () => {
    const out = sortCourses([
      { id: "a", date: "" },
      { id: "b", date: "2022-01" },
      { id: "c", date: "2024-07" },
      { id: "d", date: "" },
    ]);
    expect(out.map((c) => c.id)).toEqual(["c", "b", "a", "d"]);
  });
});

describe("filterCourses", () => {
  const list = [{ platform: "Coursera" }, { platform: "Metrix Learning" }];
  it("splits Coursera from other platforms", () => {
    expect(filterCourses(list, "coursera")).toHaveLength(1);
    expect(filterCourses(list, "other")).toHaveLength(1);
    expect(filterCourses(list, "all")).toHaveLength(2);
  });
});

describe("certifications data", () => {
  it("has unique ids and valid statuses", () => {
    const ids = COURSES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of COURSES) expect(["completed", "in-progress"]).toContain(c.status);
  });

  it("only holds https or site-relative links (or empty)", () => {
    const links = COURSES.flatMap((c) => [c.verifyUrl, c.syllabusUrl, ...(c.parts || []).map((p) => p.verifyUrl)]);
    for (const url of links) {
      if (hasLink(url)) expect(isValidLink(url), url).toBe(true);
    }
  });
});
