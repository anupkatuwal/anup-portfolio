import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CertificationsSection } from "./CertificationsSection";

describe("CertificationsSection", () => {
  it("shows a heading and only real links, opening in a new tab", () => {
    render(<CertificationsSection />);
    expect(screen.getByRole("heading", { level: 2, name: /certifications & training/i })).toBeInTheDocument();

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
    expect(screen.queryByRole("heading", { name: /python for everybody/i })).toBeNull();
    expect(screen.getByRole("heading", { name: /java se 8 & 11 exam-prep/i })).toBeInTheDocument();
  });
});
