import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContentEditor } from "./ContentEditor";
import { SITE } from "../data/content";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
let calls;

function mockApi(saved) {
  calls = [];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url, { method, body }) => {
    if (method === "GET") return saved ? json(saved) : json({ detail: "down" }, 503);
    calls.push({ method, body: body && JSON.parse(body) });
    return json({ ok: true, deploy: "started" });
  });
}
afterEach(() => vi.restoreAllMocks());

test("saving sends only what differs from the defaults", async () => {
  mockApi({ SITE: { ...SITE, role: "Saved role" }, INTERESTS: { title: "legacy" } });
  render(<ContentEditor token="t" />);
  const role = await screen.findByDisplayValue("Saved role");
  await userEvent.type(role, "!");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  expect(await screen.findByText(/Saved ✓.*rebuild has started/)).toBeInTheDocument();
  expect(calls).toEqual([{ method: "PUT", body: { SITE: { role: "Saved role!" } } }]);
});

test("one section can go back to its default, everything can be reset", async () => {
  mockApi({ SITE: { role: "Saved role" } });
  vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<ContentEditor token="t" />);
  await screen.findByDisplayValue("Saved role");
  await userEvent.click(screen.getByRole("button", { name: "Use the default for this section" }));
  expect(screen.queryByDisplayValue("Saved role")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(calls).toEqual([{ method: "PUT", body: {} }]));
  await userEvent.click(await screen.findByRole("button", { name: "Reset everything" }));
  await waitFor(() => expect(calls[1]).toEqual({ method: "DELETE", body: undefined }));
});

test("a failed load never opens an editor that could overwrite saved content", async () => {
  mockApi(null);
  render(<ContentEditor token="t" />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the saved content");
  expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
});
