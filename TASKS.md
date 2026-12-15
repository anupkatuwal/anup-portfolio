# TASKS.md

Keep this short. One active task at a time.

## Now
- Python data analysis project (`data-analysis-project/`) — teaching Anup step by step, line by line. He writes the code in his own Jupyter (Windows, conda env "analytics", Python 3.12+); dataset is Mall_Customers.csv (200 rows, committed to data/raw/). His working notebook + clean CSV live on HIS machine, not in this repo.
  Progress: Phase 1 Load ✓, Phase 2 Understand ✓, Phase 3 Questions ✓, Phase 4 Clean/validate ✓ (data was already clean; renamed cols to customer_id/gender/age/income_k/spending_score, saved mall_customers_clean.csv), Phase 5 EDA ✓ (histograms, income-vs-spending scatter ~0.01 corr → 5 blobs, the key insight).
  PAUSED mid Phase 6 (Segmentation): gave him label_segment() rule + df.apply(..., axis=1) + value_counts. Waiting on his value_counts output.
  NEXT when resumed: profile segments with groupby/agg, colour scatter by segment, optional KMeans validation, then Phase 7 KPIs (honest — NO revenue/AOV, no dates), Phase 8 insights, then his exercises.
  Teaching notes: he makes typos (figsize, quotes on column names, name=value args) — keep giving copy-ready cells, one change at a time, read tracebacks bottom-up. Correct mistakes directly (his preference).

## Next
- Anup fills the 3 Upwork TODO bullets in EXPERIENCES (content.js comments or /admin)
- Anup updates /admin-saved SITE, ABOUT, ABOUT_SPEC, PROJECTS, PROJECT_NOTES, RESUME_HIGHLIGHTS so the new copy shows

## Done
- Recruiter pass PR 2 (#28) — Problem → Approach → Outcome cards, filter tabs, loan dashboard modal (public/loan-dashboard.png), "built with AI coding tools" labels, time-saved claims removed, certifications show 4 + "Show all (8)", freelance TODO comments
- Recruiter pass PR 1 (#27) — new hero lead, plain-English line under query.sql, Copy email (hero + contact), About since-2018 paragraph, ABOUT_SPEC currently → "Open to Data / Business Analyst roles"
- Loan project card, admin-controlled order, degree name, ETL project removed (branch `add-loan-project`, merged)
- Security pass + email links (branch `security-and-email`): PyJWT 2.13→2.15.1, tokens die on password change, single-line contact fields, no OpenAPI schema, mailto to both inboxes, field-level merge of admin content. Open: dev-only npm audit fixes (Anup paused), DMARC p=none→quarantine (DNS), admin-saved SITE/ABOUT_SPEC/RESUME_HIGHLIGHTS still hold old "Backend" text — edit in /admin
- Retitled site from "Backend Developer & Data Analyst" to "Data Analyst" (title, intro, meta tags, manifest, og.png); dropped "Backend APIs" focus row
- Certifications & training section (PR #24, merged Dec 4 2026) — data in src/data/certifications.js; all certificate links verified; Intro to Generative AI left out (audited)
