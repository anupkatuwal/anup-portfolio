import { filterWork, firstSentence, liveLinkLabel, workItems } from "./projects";

test("firstSentence keeps only the first sentence", () => {
  expect(firstSentence("One thing. Two things.")).toBe("One thing.");
  expect(firstSentence("No full stop")).toBe("No full stop");
  // A decimal point is not a sentence end.
  expect(firstSentence("Reached 84.0% accuracy. Then more.")).toBe("Reached 84.0% accuracy.");
});

test("an Upwork link is labelled as a service, anything else as live", () => {
  expect(liveLinkLabel("https://www.upwork.com/services/product/x")).toBe("Upwork service");
  expect(liveLinkLabel("https://anup-katuwal.com.np")).toBe("Live");
  expect(liveLinkLabel("not a url")).toBe("Live");
});

test("workItems keeps the PROJECTS order, joins notes by id, and hides TODO copy", () => {
  const projects = [
    { id: "a", title: "A", description: "Does A. More.", metric: "1 thing", tech: ["Py"], github: "g", live: "" },
    { id: "b", title: "B", description: "Does B.", tech: [] },
    { id: "c", title: "C", description: "Does C.", tech: [] },
  ];
  const notes = [
    { id: "b", tag: "DATA", problem: "B problem", outcome: "B outcome", paper: "/research" },
    { id: "a", tag: "TODO", problem: "TODO: fill", outcome: "" },
  ];
  const items = workItems(projects, notes);
  expect(items.map((p) => p.id)).toEqual(["a", "b", "c"]);
  expect(items[1]).toMatchObject({ tag: "DATA", problem: "B problem", paper: "/research" });
  expect(items[0]).toMatchObject({ tag: "", problem: "Does A.", outcome: "1 thing", code: "g", live: "" });
  expect(items[2]).toMatchObject({ tag: "", problem: "Does C." });
});

test("workItems passes approach, category, AI label and screenshot through", () => {
  const items = workItems(
    [{ id: "a", title: "A", tech: [] }, { id: "b", title: "B", tech: [] }],
    [
      { id: "a", approach: "Did it", category: "analytics", aiBuilt: true, screenshot: "/a.png", screenshotAlt: "A chart" },
      { id: "b", approach: "TODO", category: "made-up", screenshot: "TODO" },
    ],
  );
  expect(items[0]).toMatchObject({ approach: "Did it", category: "analytics", aiBuilt: true, screenshot: "/a.png", screenshotAlt: "A chart" });
  expect(items[1]).toMatchObject({ approach: "", category: "", aiBuilt: false, screenshot: "" });
});

test("filterWork keeps everything for all and matches category otherwise", () => {
  const items = [{ id: "a", category: "ml" }, { id: "b", category: "automation" }, { id: "c", category: "" }];
  expect(filterWork(items, "all").map((p) => p.id)).toEqual(["a", "b", "c"]);
  expect(filterWork(items, "automation").map((p) => p.id)).toEqual(["b"]);
});
