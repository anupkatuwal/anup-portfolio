import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CopyEmailButton } from "./CopyEmailButton";
import { Hero } from "./Hero";
import { ContactSection } from "./ContactSection";

test("copies the contact address and says Copied", async () => {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  render(<CopyEmailButton />);
  await user.click(screen.getByRole("button", { name: /copy email/i }));
  expect(writeText).toHaveBeenCalledWith("contact@anup-katuwal.com.np");
  expect(screen.getByRole("button", { name: /copied/i })).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Copied contact@anup-katuwal.com.np");
  writeText.mockRestore();
});

test("goes back to Copy email after two seconds", async () => {
  // Real timers: wait for the label to come back instead of racing fake time.
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  render(<CopyEmailButton />);
  await userEvent.click(screen.getByRole("button", { name: /copy email/i }));
  expect(await screen.findByRole("button", { name: /copied/i })).toBeInTheDocument();
  expect(await screen.findByRole("button", { name: /copy email/i }, { timeout: 4000 })).toBeInTheDocument();
  writeText.mockRestore();
}, 8000);

test("hero keeps View work and Download CV and adds Copy email", () => {
  render(<Hero />);
  expect(screen.getByRole("link", { name: "View work" })).toHaveAttribute("href", "#work");
  expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("href", "/resume.pdf");
  expect(screen.getByRole("button", { name: /copy email/i })).toBeInTheDocument();
});

test("contact links include Copy email beside LinkedIn and GitHub", () => {
  render(<ContactSection />);
  const list = screen.getByRole("link", { name: /linkedin/i }).closest("ul");
  expect(list).toContainElement(screen.getByRole("link", { name: /github/i }));
  expect(list).toContainElement(screen.getByRole("button", { name: /copy email/i }));
});
