# TASKS.md

Keep this short. One active task at a time.

## Now
- (none)

## Next
- Merge branch `claude/pensive-bell-q6o0c0` (audit fixes), then check live `/assets/*` Cache-Control and the mobile menu
- Anup updates /admin-saved SITE, ABOUT, ABOUT_SPEC, PROJECTS, PROJECT_NOTES, RESUME_HIGHLIGHTS so the new copy shows

## Done
- Audit fixes (branch `claude/pensive-bell-q6o0c0`, not merged): cache headers for /assets (1 year) and /fonts (30 days), 5s Resend timeout, tables created by `python api/index.py` instead of at import, global rate-limit purge, localhost origins off on Vercel, 24px tap targets, print styles, form privacy note, "200 OK" label, mobile menu is a link list. New DB or new model: run `python api/index.py` once
- Site copy refresh (branch `update-site-copy`): new SITE lead/console, ABOUT, ABOUT_SPEC, STACK, EXPERIENCES (Upwork Nov 2024–present with 3 bullets, freelance supervisor row corrected), RESUME_HIGHLIGHTS, SKILL_MATRIX; new LinkedIn link; resume.pdf replaced with the Dec 12 master résumé (MCIS 2021–2026)
- Recruiter pass PR 2 (#28) — Problem → Approach → Outcome cards, filter tabs, loan dashboard modal (public/loan-dashboard.png), "built with AI coding tools" labels, time-saved claims removed, certifications show 4 + "Show all (8)", freelance TODO comments
- Recruiter pass PR 1 (#27) — new hero lead, plain-English line under query.sql, Copy email (hero + contact), About since-2018 paragraph, ABOUT_SPEC currently → "Open to Data / Business Analyst roles"
- Loan project card, admin-controlled order, degree name, ETL project removed (branch `add-loan-project`, merged)
- Security pass + email links (branch `security-and-email`): PyJWT 2.13→2.15.1, tokens die on password change, single-line contact fields, no OpenAPI schema, mailto to both inboxes, field-level merge of admin content. Open: dev-only npm audit fixes (Anup paused), DMARC p=none→quarantine (DNS), admin-saved SITE/ABOUT_SPEC/RESUME_HIGHLIGHTS still hold old "Backend" text — edit in /admin
- Retitled site from "Backend Developer & Data Analyst" to "Data Analyst" (title, intro, meta tags, manifest, og.png); dropped "Backend APIs" focus row
- Certifications & training section (PR #24, merged Dec 4 2026) — data in src/data/certifications.js; all certificate links verified; Intro to Generative AI left out (audited)
