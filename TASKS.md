# TASKS.md

Keep this short. One active task at a time.

## Now
- Recruiter pass PR 2 — work & certifications (branch `pr2-work-and-certs`): Problem → Approach → Outcome cards, filter tabs (5 projects), loan dashboard modal, "built with AI coding tools" labels, time-saved claims removed, certifications show 4 + "Show all (8)", freelance TODO comments. Blocked on Anup: add public/loan-dashboard.png before merge; update PROJECT_NOTES, PROJECTS (upwork-agent), RESUME_HIGHLIGHTS in /admin after merge

## Next
- Anup fills the 3 Upwork TODO bullets in EXPERIENCES (content.js comments or /admin)

## Done
- Recruiter pass PR 1 — copy & hero (branch `pr1-copy-and-hero`): new lead, plain-English line under query.sql, Copy email in hero + contact links, About since-2018 paragraph, ABOUT_SPEC currently → "Open to Data / Business Analyst roles". Footer clock checked live: works, no fix. Anup updates SITE.lead, SITE.console, ABOUT, ABOUT_SPEC in /admin
- Loan project card, admin-controlled order, degree name, ETL project removed (branch `add-loan-project`, merged)
- Security pass + email links (branch `security-and-email`): PyJWT 2.13→2.15.1, tokens die on password change, single-line contact fields, no OpenAPI schema, mailto to both inboxes, field-level merge of admin content. Open: dev-only npm audit fixes (Anup paused), DMARC p=none→quarantine (DNS), admin-saved SITE/ABOUT_SPEC/RESUME_HIGHLIGHTS still hold old "Backend" text — edit in /admin
- Retitled site from "Backend Developer & Data Analyst" to "Data Analyst" (title, intro, meta tags, manifest, og.png); dropped "Backend APIs" focus row
- Certifications & training section (PR #24, merged Dec 4 2026) — data in src/data/certifications.js; all certificate links verified; Intro to Generative AI left out (audited)
