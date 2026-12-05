import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkSection } from "./WorkSection";
import { ScreenshotModal } from "./ScreenshotModal";
import { PROJECT_NOTES } from "../data/content";
import { existsSync } from "node:fs";
import path from "node:path";

// Tests run from anup_portfolio_frontend/ (vitest root).
const PUBLIC_DIR = path.join(globalThis.process.cwd(), "public");

// jsdom has <dialog> but not showModal()/close().
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true; };
  HTMLDialogElement.prototype.close ??= function close() {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

const card = (title) => screen.getByRole("link", { name: title }).closest("article");

test("loan card reads Problem → Approach → Outcome with only the given facts", () => {
  render(<WorkSection />);
  const loan = within(card("Bank Loan Risk Analysis & Dashboard"));
  const labels = loan.getAllByRole("term").map((t) => t.textContent);
  expect(labels).toEqual(["Problem", "Approach", "Outcome"]);
  expect(loan.getByText(/38,576 loans/)).toBeInTheDocument();
  expect(loan.getByText(/12 DAX measures/)).toBeInTheDocument();
  expect(loan.getByText(/5\.7% of grade A loans defaulted vs\. 31\.3% of grade G/)).toBeInTheDocument();
});

test("AI-built projects are labelled and make no time-saved claims", () => {
  render(<WorkSection />);
  for (const title of ["Upwork Proposal Automation Agent", "AI Daily Briefing"]) {
    const c = card(title);
    expect(within(c).getByText("built with AI coding tools")).toBeInTheDocument();
    expect(c.textContent).not.toMatch(/\bmin(ute)?s?\b/i);
  }
  expect(within(card("Bank Loan Risk Analysis & Dashboard")).queryByText("built with AI coding tools")).toBeNull();
});

test("filter tabs show with 5+ projects and narrow the grid", async () => {
  render(<WorkSection />);
  const group = screen.getByRole("group", { name: /filter projects/i });
  const names = within(group).getAllByRole("button").map((b) => b.textContent.replace(/\s*\d+$/, ""));
  expect(names).toEqual(["All", "Analytics", "ML & Research", "Automation"]);

  await userEvent.click(within(group).getByRole("button", { name: /automation/i }));
  const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  expect(titles).toEqual(["Upwork Proposal Automation Agent", "AI Daily Briefing"]);
});

test("loan card opens the dashboard screenshot", async () => {
  render(<WorkSection />);
  const loan = within(card("Bank Loan Risk Analysis & Dashboard"));
  await userEvent.click(loan.getByRole("button", { name: /view dashboard/i }));
  const dialog = screen.getByRole("dialog", { name: "Bank Loan Risk Analysis & Dashboard" });
  expect(within(dialog).getByRole("img", { name: /power bi dashboard/i })).toHaveAttribute("src", "/loan-dashboard.png");
});

test("screenshot modal opens labelled and closes back to the button", async () => {
  render(<ScreenshotModal src="/x.png" alt="Power BI dashboard" title="Bank Loan Risk Analysis & Dashboard" />);
  const trigger = screen.getByRole("button", { name: /view dashboard/i });
  await userEvent.click(trigger);
  const dialog = screen.getByRole("dialog", { name: "Bank Loan Risk Analysis & Dashboard" });
  expect(within(dialog).getByRole("img", { name: /power bi dashboard/i })).toHaveAttribute("src", "/x.png");
  await userEvent.click(within(dialog).getByRole("button", { name: /close/i }));
  expect(dialog.open).toBe(false);
  expect(trigger).toHaveFocus();

  // Esc closes it too (the browser fires "cancel" then closes a modal <dialog>).
  await userEvent.click(trigger);
  expect(dialog.open).toBe(true);
  dialog.close();
  expect(dialog.open).toBe(false);
  expect(trigger).toHaveFocus();
});

test("every project screenshot points to a file that exists in public/", () => {
  for (const n of PROJECT_NOTES) {
    if (!n.screenshot) continue;
    expect(n.screenshot.startsWith("/"), n.screenshot).toBe(true);
    expect(existsSync(path.join(PUBLIC_DIR, n.screenshot)), `missing public${n.screenshot}`).toBe(true);
  }
});
