import { describe, expect, it } from "vitest";
import { mailtoHref, siteEmails } from "./contact";
import { SITE } from "../data/content";

describe("mailtoHref", () => {
  it("addresses both inboxes from the site content", () => {
    expect(mailtoHref(SITE)).toBe("mailto:contact@anup-katuwal.com.np,katuwalanup@gmail.com");
  });
  it("falls back to SITE.email when emails is missing", () => {
    expect(mailtoHref({ email: "a@b.co" })).toBe("mailto:a@b.co");
  });
  it("drops malformed or injected entries and duplicates", () => {
    expect(siteEmails({ emails: ["a@b.co", "a@b.co", "x?cc=evil@e.com", "bad", "c@d.io"] })).toEqual(["a@b.co", "c@d.io"]);
  });
});

import { mergeContent } from "../context/ContentContext";

describe("mergeContent", () => {
  it("keeps new default fields when the admin copy predates them", () => {
    const merged = mergeContent(
      { SITE: { email: "a@b.co", emails: ["a@b.co", "c@d.io"], role: "Data Analyst" }, LIST: [1] },
      { SITE: { email: "a@b.co", role: "Old role" }, LIST: [2] },
    );
    expect(merged.SITE).toEqual({ email: "a@b.co", emails: ["a@b.co", "c@d.io"], role: "Old role" });
    expect(merged.LIST).toEqual([2]);
  });
});
