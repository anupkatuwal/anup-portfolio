import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CertificationsSection } from "./CertificationsSection";
import { ContentProvider } from "../context/ContentContext";

describe("CertificationsSection", () => {
  it("shows the 4 newest first and the rest behind Show all (8)", async () => {
    render(<CertificationsSection />);
    const courseHeadings = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(courseHeadings()).toEqual([
      "Advanced Data Analysis with Python",
      "Google Data Analytics Professional Certificate",
      "Introduction to Business Analysis Using Spreadsheets: Basics",
      "Building Modern Java Applications on AWS",
    ]);
    const toggle = screen.getByRole("button", { name: "Show all (8)" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(courseHeadings()).toHaveLength(8);
    expect(screen.getByRole("button", { name: "Show fewer" })).toHaveAttribute("aria-expanded", "true");
  });

  it("shows a heading and only real links, opening in a new tab", async () => {
    render(<CertificationsSection />);
    expect(screen.getByRole("heading", { level: 2, name: /certifications & training/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /show all/i }));

    const verify = screen.getByRole("link", { name: /verify aws cloud technical essentials certificate/i });
    expect(verify).toHaveAttribute("target", "_blank");
    expect(verify).toHaveAttribute("rel", "noopener noreferrer");

    // Python for Everybody now has a verify link.
    expect(screen.queryByRole("link", { name: /verify python for everybody specialization certificate/i })).toHaveAttribute("rel", "noopener noreferrer");
    // Google Data Analytics has no full-program certificate yet -> syllabus only.
    expect(screen.queryByRole("link", { name: /verify google data analytics professional certificate certificate/i })).toBeNull();
    expect(screen.getByRole("link", { name: /view google data analytics professional certificate syllabus/i })).toBeInTheDocument();
  });

  it("filters by platform", async () => {
    render(<CertificationsSection />);
    const group = screen.getByRole("group", { name: /filter courses/i });
    await userEvent.click(within(group).getByRole("button", { name: /other/i }));
    expect(within(group).getByRole("button", { name: /other/i })).toHaveAttribute("aria-pressed", "true");
    const more = screen.queryByRole("button", { name: /show all/i });
    if (more) await userEvent.click(more);
    expect(screen.queryByRole("heading", { name: /python for everybody/i })).toBeNull();
    expect(screen.getByRole("heading", { name: /java se 8 & 11 exam-prep/i })).toBeInTheDocument();
  });

  it("shows saved courses but no button for an unsafe link", async () => {
    const course = { id: "x", name: "Saved course", platform: "Coursera", status: "completed", date: "2026-01" };
    const parts = [{ name: "Part one", verifyUrl: "/\\evil.example" }];
    const saved = { COURSES: [{ ...course, verifyUrl: "//evil.example/cert", syllabusUrl: "/syllabus.pdf", parts }] };
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(saved)));
    render(<ContentProvider><CertificationsSection /></ContentProvider>);
    expect(await screen.findByRole("heading", { name: "Saved course" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /verify/i })).toBeNull();
    expect(screen.getByRole("link", { name: /view saved course syllabus/i })).toHaveAttribute("href", "/syllabus.pdf");
    fetchSpy.mockRestore();
  });
});
