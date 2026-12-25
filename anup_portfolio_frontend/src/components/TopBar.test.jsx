import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TopBar } from "./TopBar";

test("renders the handle and every section link", () => {
  render(<TopBar path="/" />);
  expect(screen.getByText("anup.katuwal")).toBeInTheDocument();
  ["About", "Work", "Stack", "Log", "Contact"].forEach((label) => {
    expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", `#${label.toLowerCase()}`);
  });
  expect(screen.getByRole("button", { name: "Open command palette" })).toBeInTheDocument();
});

test("links jump home from a sub-page", () => {
  render(<TopBar path="/research" />);
  expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("href", "/#work");
});

test("the menu button opens a list of section links; a link or Escape closes it", async () => {
  render(<TopBar path="/" />);
  const mobileNav = () => screen.queryByRole("navigation", { name: "Mobile navigation" });
  expect(mobileNav()).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(within(mobileNav()).getAllByRole("link")).toHaveLength(6);
  expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(within(mobileNav()).getByRole("link", { name: "Work" }));
  expect(mobileNav()).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
  await userEvent.keyboard("{Escape}");
  expect(mobileNav()).toBeNull();
  expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(mobileNav()).not.toBeNull();
  await userEvent.pointer({ keys: "[MouseLeft]", target: document.body });
  expect(mobileNav()).toBeNull();
});
