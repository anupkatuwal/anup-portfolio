// src/data/content.js
//
// ─── DEFAULT / FALLBACK SITE CONTENT ─────────────────────────────────────────
//
// These exports are the *bundled defaults*. At runtime the site fetches any
// saved content from the API (/api/content, editable in /admin) and overlays
// it on top of these. If the API is empty or unreachable, the site renders
// these defaults — so it can never go blank.
//
// You can still edit this file directly to change the baseline (then push,
// Vercel rebuilds). For day-to-day edits, use the admin panel instead.
// ──────────────────────────────────────────────────────────────────────────────

/* ── SKILLS ───────────────────────────────────────────────────────────────────
   Each row = one domain. `primary: true` items render highlighted chips.     */

import { COURSES } from "./certifications.js";

export const PRIMARY_SKILLS = ["Python", "SQL (MySQL)", "ETL", "Pandas"];

export const SKILLS = [
  { domain: "data & ml",    items: ["Python", "Pandas", "NumPy", "SQL (MySQL)", "ETL Pipelines", "Data Warehousing", "Star Schema", "BERT", "Transformers", "Scikit-learn", "Fairness Metrics"] },
  { domain: "engineering",  items: ["FastAPI", "React", "Vite", "REST APIs", "PostgreSQL", "GitHub Actions"] },
  { domain: "tools",        items: ["Git", "Jupyter", "Google Colab", "VS Code", "Linux", "Power BI"] },
];

/* ── EXPERIENCE ───────────────────────────────────────────────────────────────
   Newest first. `minor: true` renders a compact card with `description`
   instead of bullets.                                                        */

export const EXPERIENCES = [
  {
    role: "Freelance Developer",
    org: "Upwork",
    period: "Jan 2021 — present",
    location: "Remote",
    // TODO(Anup): add up to 3 bullets from real Upwork work, then move them
    // into the array below. Only results you can back up in an interview.
    // TODO bullet 1: e.g. the kind of data / automation work clients hired you for
    // TODO bullet 2: e.g. tools used on a specific job (Python, SQL, Power BI…)
    // TODO bullet 3: e.g. an outcome a client confirmed (only if true)
    bullets: [],
  },
  {
    role: "Graduate Researcher — NLP & Data Analytics",
    org: "NCIT, Pokhara University",
    period: "Apr 2022 – Apr 2026",
    location: "Kathmandu, Nepal",
    bullets: [
      "Built data pipelines to preprocess and analyze 10,000 Reddit posts using Python and SQL.",
      "Thesis: FairBERT — bias mitigation in mental-health sentiment analysis using fine-tuned BERT (84% accuracy, macro-F1 0.688, written in IEEE format).",
      "Designed and maintained structured databases for storing research outputs and experimental results.",
    ],
  },
  {
    role: "Consultant Supervisor",
    org: "Bhatta IT Consultancy Services (Remote — Austin, TX)",
    period: "Jan 2021 — Jul 2022",
    location: "Kathmandu, Nepal",
    bullets: [
      "Supervised junior developers on Java and Spring Boot projects.",
      "Code review, mentorship, and pair-programming to improve team quality.",
    ],
  },
  {
    role: "Teaching Assistant — Database Management Systems",
    org: "College of Applied Business (CAB)",
    period: "Feb 2018 — Sep 2018",
    location: "Kathmandu, Nepal",
    bullets: [
      "Delivered MySQL lab sessions covering database design, normalization, stored procedures, and complex SQL queries for 30+ students.",
      "Developed hands-on exercises on relational schema design, data modeling, and ETL fundamentals.",
    ],
  },
];

/* ── EDUCATION ──────────────────────────────────────────────────────────── */

export const EDUCATION = [
  {
    degree: "Master's in Computer Information Systems",
    inst: "NCIT, Pokhara University",
    period: "Fall 2021 – Apr 2026",
    details: "CGPA 3.71 · Thesis: Bias Mitigation in Mental Health Sentiment Analysis using BERT with Fairness Techniques.",
  },
  {
    degree: "B.Sc. in Computer Information Systems",
    inst: "Columbia College, Denver, Colorado",
    period: "2010 – 2014",
    details: "GPA 3.36 · Focus on information systems and programming.",
  },
];

/* ── CERTIFICATIONS & TRAINING ────────────────────────────────────────────────
   `note` shows as a badge (e.g. "In Progress"). `id` is the credential ID
   (not currently displayed, kept for reference).                             */

export const TRAINING = [
  {
    name: "Advanced Data Analysis with Python",
    org: "Broadway Infosys",
    period: "May 2026 – Running",
    note: "In Progress",
    tag: "training",
  },
];

/* Featured certifications get full cards; everything in FOUNDATIONS renders
   as a single compact line with one link. */
export const CERTIFICATIONS = [
  {
    name: "Google Data Analytics Certificate",
    org: "Google on Coursera",
    period: "Jul 2024",
    note: "In Progress — 6/9 courses",
    tag: "cert",
  },
  {
    name: "Building Modern Java Applications on AWS",
    org: "Amazon Web Services (AWS)",
    period: "Mar 2022",
    link: "https://coursera.org/verify/VY4V3AXMX2S7",
    tag: "cert",
  },
  {
    name: "AWS Cloud Technical Essentials",
    org: "Amazon Web Services (AWS)",
    period: "Jan 2022",
    link: "https://coursera.org/share/28d3e6ca9e7dd3b819459f047bea25a2",
    tag: "cert",
  },
];

export const FOUNDATIONS = [
  {
    label: "Java foundations",
    items: [
      "TestPrep Java SE 8 Programmer I",
      "SE 8 Classes & Objects",
      "SE 8 Methods & Encapsulation",
      "SE 11 Arrays & Program Flow",
    ],
    note: "Skillsoft / Metrix Learning · Dec 2021",
    link: "/cert-java-se8.pdf",
    linkLabel: "download certificate ↗",
  },
  {
    label: "Foundations",
    items: [
      "Python for Everybody (Univ. of Michigan)",
      "Business Analysis with Spreadsheets (Coursera)",
      "WordPress Website Build (Coursera)",
    ],
    note: "",
    link: "https://www.linkedin.com/in/anupkatuwal1989/details/certifications/",
    linkLabel: "view credentials ↗",
  },
];

/* ── RESUME HIGHLIGHTS ────────────────────────────────────────────────────────
   Bullet list shown next to the Download PDF button.                         */

export const RESUME_HIGHLIGHTS = [
  "Master of Computer Information System (MCIS) — CGPA 3.71 (NCIT, Pokhara University)",
  "FairBERT thesis: fine-tuned BERT on 10,000 Reddit posts · 84% accuracy · 35% mean bias reduction (80% on dialect)",
  "Upwork Proposal Automation Agent · job post in, tailored proposal out (Claude API + Google Docs)",
  "Google Data Analytics (6/9) · Python for Everybody · AWS certified",
  "Currently training: Advanced Data Analysis with Python at Broadway Infosys (started May 2026)",
];

/* ── PROJECTS ─────────────────────────────────────────────────────────────────
   `featured: true` sorts a project to the top of the grid.
   `metric` is the one-line mono stat shown under the title.
   `tech` is a list of chip labels. Leave `live` as "" if there's no demo.    */

export const PROJECTS = [
  {
    id: "thesis",
    metric: "84% accuracy · DPD −35.4% · Master's thesis",
    title: "Bias-Aware Mental Health Sentiment Analysis",
    description:
      "Master's thesis (FairBERT): fine-tuned BERT with adversarial debiasing and counterfactual augmentation on RMH-Bias-10K, a 10,000-post Reddit mental-health dataset built for this research. Achieved 84.0% accuracy, macro-F1 0.688, and ROC-AUC 0.843 — outperforming BiLSTM and vanilla BERT baselines — while reducing mean demographic parity difference by 35.4% and dialect DPD by 79.8% (0.327 → 0.066). Written as an IEEE-format thesis at NCIT, Pokhara University.",
    tech: ["Python", "BERT", "HuggingFace", "Pandas", "Scikit-learn", "Reddit API"],
    github: "https://github.com/anupkatuwal/bias-aware-sentiment-analysis-mental-health",
    live: "",
    featured: true,
  },
  {
    id: "loan-risk",
    metric: "38,576 loans · 13.8% bad · 12 DAX measures",
    title: "Bank Loan Risk Analysis & Dashboard",
    description:
      "Analyzed 38,576 bank loans issued in 2021 to find what drives defaults. Cleaned the raw Excel data in pandas, analyzed performance, monthly trends and risk drivers with matplotlib charts, and built an interactive Power BI dashboard with 12 DAX measures and slicers for grade, term, purpose and state. 13.8% of loans went bad ($28.2M lost); loan grade was the strongest risk signal (5.7% bad for grade A vs. 31.3% for grade G), and 60-month loans went bad about twice as often as 36-month loans.",
    tech: ["Python", "Pandas", "Matplotlib", "Power BI", "DAX"],
    github: "https://github.com/anupkatuwal/bank-loan-analysis-2021",
    live: "",
    featured: true,
  },
  {
    id: "upwork-agent",
    metric: "job post in → tailored proposal in Google Docs",
    title: "Upwork Proposal Automation Agent",
    description:
      "Python agent that reads a job post, generates a tailored proposal and workflow diagram using the Claude API, and saves them to Google Docs. Built with AI coding tools.",
    tech: ["Python", "Claude API", "Google Docs API", "Automation"],
    github: "https://github.com/anupkatuwal/upwork-proposal-agent",
    live: "",
  },
  {
    id: "portfolio",
    metric: "React + FastAPI · serverless on Vercel",
    title: "Personal Portfolio — anup-portfolio",
    description:
      "This site. A React + Vite single-page frontend on a FastAPI serverless backend (Vercel), with site content managed through a JWT-protected admin panel and stored as JSON in Postgres (Neon). Hardened on the backend with bcrypt auth and in-app password changes, Postgres-backed plus edge (WAF) rate limiting, a full set of security headers (CSP, HSTS, and more), and a spam-resistant contact form that emails on submit. Front end features a dark/light theme, animated hero, scroll-aware navbar, and a skills table with primary-chip highlighting. Built and iterated entirely with Claude Code.",
    tech: ["React", "Vite", "FastAPI", "Python", "PostgreSQL", "JWT", "Vercel", "Claude Code"],
    github: "https://github.com/anupkatuwal/anup-portfolio",
    live: "https://anup-katuwal.com.np",
  },
  {
    id: "daily-briefing",
    metric: "multi-account · runs daily · zero-touch",
    title: "AI Daily Briefing",
    description:
      "Automated personal assistant that aggregates unread email across multiple Gmail accounts, the day's Google Calendar, and news headlines each morning, then has Claude generate a structured briefing delivered as a formatted HTML email. Replying to that email triggers Claude to respond to or delete messages on your behalf, routed back to the right account. Runs serverless on GitHub Actions on a fixed schedule.",
    tech: ["Python", "Claude AI", "Gmail API", "Google Calendar API", "GitHub Actions", "OAuth"],
    github: "https://github.com/anupkatuwal/daily-briefing",
    live: "",
  },
];

/* ── ABOUT ────────────────────────────────────────────────────────────────────
   Short academic + professional bio shown in the About section.
   `milestones` is no longer rendered (Education covers it); kept so saved
   content keeps its shape.                                                 */

export const ABOUT = {
  lead:
    "I'm a data analyst with a Computer Information Systems background. I work " +
    "with Python, Microsoft SQL Server, and Power BI, where I build dashboards " +
    "with DAX.",
  body: [
    "I've worked with data and software since 2018: first as a teaching " +
    "assistant for Database Management Systems at the College of Applied " +
    "Business, then supervising junior developers on Java and Spring Boot " +
    "projects, then Master's thesis research in machine learning at NCIT — " +
    "and freelancing on Upwork since 2021.",
    "My Master's research at NCIT (Pokhara University) studied fairness in " +
    "mental-health sentiment analysis: I built RMH-Bias-10K, a 10,000-post Reddit " +
    "corpus, and fine-tuned BERT with adversarial debiasing and counterfactual " +
    "augmentation to cut demographic bias without giving up accuracy.",
    "Alongside that I learn by building projects end to end: a bank loan " +
    "risk analysis with a Power BI dashboard, an agent that drafts " +
    "proposals, and this site. Several were built with the help of AI coding " +
    "tools — the projects are open on GitHub if you want to look.",
  ],
  milestones: [
    {
      year: "2010 – 2014",
      title: "B.Sc. in Computer Information Systems",
      detail: "Columbia College, Denver, Colorado · GPA 3.36",
    },
    {
      year: "2021 – 2026",
      title: "Master of Computer Information System",
      detail: "NCIT, Pokhara University · CGPA 3.71",
    },
    {
      year: "2024 – present",
      title: "Research & Applied Projects",
      detail: "FairBERT thesis · loan risk analysis · data automation",
    },
  ],
};

/* ── RESEARCH ─────────────────────────────────────────────────────────────────
   Powers the /research page. `charts` are rendered as inline SVG bar charts —
   every number below comes from the thesis; do not add figures you can't cite.
   `references` are formatted IEEE-style ([1], [2], …) in source order.       */

export const RESEARCH = {
  title: "Bias Mitigation in Mental-Health Sentiment Analysis using BERT with Fairness Techniques",
  shortTitle: "FairBERT",
  venue: "Master's thesis · NCIT, Pokhara University",
  period: "2024 – 2026",
  keywords: ["Fairness in NLP", "BERT", "Adversarial Debiasing", "Counterfactual Augmentation", "Mental Health"],
  thesisUrl: "https://github.com/anupkatuwal/bias-aware-sentiment-analysis-mental-health",
  /* The metric row on the homepage. Every figure is from the abstract below. */
  metrics: [
    { value: "84.0%",         label: "accuracy" },
    { value: "0.688",         label: "macro-F1" },
    { value: "−35.4%",        label: "mean DPD" },
    { value: "0.327 → 0.066", label: "dialect DPD" },
  ],
  abstract:
    "Sentiment classifiers trained on social-media mental-health text inherit the " +
    "demographic skew of their training data, and the resulting error is not evenly " +
    "distributed: posts written in non-standard dialects are misread far more often " +
    "than posts written in standard English. This work introduces FairBERT, a " +
    "fine-tuned BERT classifier trained on RMH-Bias-10K — a purpose-built corpus of " +
    "10,000 Reddit mental-health posts — that combines adversarial debiasing with " +
    "counterfactual data augmentation. FairBERT reaches 84.0% accuracy, 0.688 " +
    "macro-F1 and 0.843 ROC-AUC while reducing mean demographic parity difference " +
    "by 35.4%, with the largest gain on dialect, where DPD falls from 0.327 to " +
    "0.066 (−79.8%). The results show that a substantial share of the measured bias " +
    "can be removed at a small, quantifiable cost to raw accuracy.",
  methodology: [
    {
      step: "01",
      title: "Corpus construction",
      detail:
        "Collected 10,000 Reddit mental-health posts through the Reddit API and " +
        "assembled RMH-Bias-10K: de-duplicated, anonymised, sentiment-labelled, and " +
        "annotated with the demographic proxies (gender, dialect, age band) the " +
        "fairness metrics are measured over.",
    },
    {
      step: "02",
      title: "Baselines",
      detail:
        "Trained a BiLSTM and a vanilla fine-tuned BERT classifier as reference " +
        "points, so every fairness gain could be reported against a like-for-like " +
        "accuracy baseline rather than in isolation.",
    },
    {
      step: "03",
      title: "Counterfactual augmentation",
      detail:
        "Generated counterfactual variants of training posts by swapping demographic " +
        "markers while holding the sentiment-bearing content fixed, so the model sees " +
        "the same affect expressed across group identities.",
    },
    {
      step: "04",
      title: "Adversarial debiasing",
      detail:
        "Attached an adversary head that predicts the protected attribute from the " +
        "encoder representation and trained it against the classifier with a gradient " +
        "reversal layer, pushing group information out of the representation.",
    },
    {
      step: "05",
      title: "Evaluation",
      detail:
        "Reported accuracy, macro-F1 and ROC-AUC alongside demographic parity " +
        "difference and equalised-odds gaps per protected attribute — accuracy alone " +
        "is not a result in fairness work.",
    },
  ],
  /* Performance of the final FairBERT model. Baseline numbers for BiLSTM /
     vanilla BERT are not published here — add them once the exact figures are
     confirmed from the thesis tables, rather than estimating. */
  charts: [
    {
      id: "performance",
      title: "FairBERT — classification performance",
      note: "Final model, held-out test split of RMH-Bias-10K.",
      unit: "score",
      max: 1,
      bars: [
        { label: "Accuracy",  value: 0.84  },
        { label: "Macro-F1",  value: 0.688 },
        { label: "ROC-AUC",   value: 0.843 },
      ],
    },
    {
      id: "fairness",
      title: "Demographic parity difference — before vs. after debiasing",
      note: "Lower is fairer. Dialect DPD falls 79.8%; the mean across protected attributes falls 35.4%.",
      unit: "DPD",
      max: 0.35,
      grouped: true,
      bars: [
        { label: "Dialect", before: 0.327, after: 0.066 },
      ],
    },
  ],
  results: [
    "84.0% accuracy, 0.688 macro-F1 and 0.843 ROC-AUC on the held-out split — ahead of both the BiLSTM and vanilla-BERT baselines.",
    "Mean demographic parity difference reduced by 35.4% across the protected attributes measured.",
    "Dialect DPD reduced from 0.327 to 0.066 — a 79.8% reduction, the largest single fairness gain in the study.",
    "Counterfactual augmentation and adversarial debiasing are complementary: neither alone reproduced the combined result.",
  ],
  /* IEEE-style references, numbered in citation order. */
  references: [
    'J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova, "BERT: Pre-training of deep bidirectional transformers for language understanding," in Proc. NAACL-HLT, Minneapolis, MN, USA, 2019, pp. 4171–4186.',
    'B. H. Zhang, B. Lemoine, and M. Mitchell, "Mitigating unwanted biases with adversarial learning," in Proc. AAAI/ACM Conf. AI, Ethics, and Society, New Orleans, LA, USA, 2018, pp. 335–340.',
    'M. Hardt, E. Price, and N. Srebro, "Equality of opportunity in supervised learning," in Adv. Neural Inf. Process. Syst., vol. 29, Barcelona, Spain, 2016, pp. 3315–3323.',
    'S. Barocas, M. Hardt, and A. Narayanan, Fairness and Machine Learning: Limitations and Opportunities. Cambridge, MA, USA: MIT Press, 2023.',
    'S. Blodgett, S. Barocas, H. Daumé III, and H. Wallach, "Language (technology) is power: A critical survey of ‘bias’ in NLP," in Proc. ACL, Online, 2020, pp. 5454–5476.',
    'Y. Ganin and V. Lempitsky, "Unsupervised domain adaptation by backpropagation," in Proc. Int. Conf. Machine Learning, Lille, France, 2015, pp. 1180–1189.',
  ],
};

/* ── SKILLS MATRIX ────────────────────────────────────────────────────────────
   Grouped by how well established each skill is, deliberately without
   numeric proficiency ratings — a "4/5" is a claim nobody can check and
   which the site owner never made. `using` is current working knowledge;
   `learning` is in progress and labelled as such on the page.            */

export const SKILL_MATRIX = {
  using: [
    "Python — data analysis",
    "pandas / NumPy",
    "Microsoft SQL Server",
    "SQL queries & schema design",
    "BERT / Transformers (thesis)",
    "Scikit-learn (thesis)",
    "Technical writing (IEEE format)",
    "Teaching & mentoring",
    "Git & GitHub",
  ],
  learning: [
    "Power BI — dashboards",
    "Tableau — dashboards",
    "ETL pipelines & data warehousing",
  ],
};

/* ── SITE ─────────────────────────────────────────────────────────────────────
   Identity, hero copy and the status bar. `available` drives the status-bar
   dot ("available for work" vs "heads down"). The hero console is the
   SELECT shown on the homepage; each row is one result line.              */

export const SITE = {
  name: "Anup Katuwal",
  handle: "anup.katuwal",
  role: "Data Analyst",
  lead: "I turn messy data into clear answers for business decisions — using Python, SQL Server and Power BI.",
  // Plain-English line under the query.sql card in the hero.
  valueNote:
    "In plain terms: I find out what is behind a business number — for example, " +
    "which loans are most likely to go bad — and put it in a dashboard people can act on.",
  location: "Bhaktapur, Nepal",
  email: "contact@anup-katuwal.com.np",
  // Every inbox the site's email links send to (see src/lib/contact.js).
  emails: ["contact@anup-katuwal.com.np", "katuwalanup@gmail.com"],
  cvUrl: "/resume.pdf",
  siteUrl: "https://anup-katuwal.com.np",
  github: "https://github.com/anupkatuwal",
  linkedin: "https://www.linkedin.com/in/anupkatuwal1989",
  available: true,
  console: {
    file: "query.sql",
    query: "SELECT focus, stack\nFROM anup WHERE year = 2026;",
    rows: [
      { focus: "Data analytics", stack: "Python · pandas · SQL" },
      { focus: "ML research",    stack: "BERT · fairness" },
    ],
    footer: "2 rows · 12ms",
  },
};

/* ── ABOUT SPEC SHEET ─────────────────────────────────────────────────────────
   The key/value table beside the About text.                                */

export const ABOUT_SPEC = [
  { key: "based_in",  value: "Bhaktapur, Nepal" },
  { key: "focus",     value: "Data analytics · ML research" },
  { key: "education", value: "MCIS, Pokhara University · BSc CIS, Columbia College (Denver)" },
  { key: "languages", value: "Python · SQL · Java" },
  { key: "currently", value: "Open to Data / Business Analyst roles" },
];

/* ── STACK ────────────────────────────────────────────────────────────────────
   The stack table. No ratings, no logos.                                    */

export const STACK = [
  { area: "Languages", tools: "Python, SQL, Java",          use: "Analysis, APIs, scripting" },
  { area: "Data",      tools: "pandas, PostgreSQL, MySQL",  use: "Cleaning, querying, modelling" },
  { area: "BI",        tools: "Power BI, DAX",              use: "Dashboards, reporting" },
  { area: "Backend",   tools: "FastAPI, Spring Boot",       use: "REST APIs, services" },
  { area: "Cloud",     tools: "Google Cloud, Firebase",     use: "Hosting, auth, storage" },
  { area: "ML",        tools: "BERT, scikit-learn",         use: "NLP, fairness research" },
];

/* ── PROJECT NOTES ────────────────────────────────────────────────────────────
   Card copy for the Work section, joined to PROJECTS by `id`. The page
   follows the PROJECTS order (set in /admin); the first project is the
   featured card. Each card reads Problem → Approach → Outcome, restating
   what the project description already says — no new numbers, no time-saved
   claims. `category` drives the Work filter tabs (analytics | ml |
   automation; anything else shows under All only). `aiBuilt` adds a "built
   with AI coding tools" label. `screenshot` adds a "View dashboard" button
   that opens the image in a modal. `paper` is an optional link (e.g.
   /research); `stats` fills the featured card's right-hand panel.          */

export const PROJECT_NOTES = [
  {
    id: "thesis",
    tag: "ML · NLP",
    category: "ml",
    problem: "Sentiment models misread mental-health posts written in non-standard dialects far more often than standard English.",
    approach: "Built a 10,000-post Reddit dataset and fine-tuned BERT with fairness techniques (adversarial debiasing and counterfactual augmentation).",
    outcome: "84.0% accuracy, with dialect bias (DPD) cut from 0.327 to 0.066.",
    paper: "/research",
    stats: [
      { label: "posts",       value: "10K" },
      { label: "accuracy",    value: "84.0%" },
      { label: "dialect DPD", value: "0.327 → 0.066" },
    ],
  },
  {
    id: "loan-risk",
    tag: "ANALYTICS · BI",
    category: "analytics",
    problem: "Which bank loans go bad, and what do they have in common?",
    approach: "Cleaned and analyzed 38,576 loans issued in 2021 in Python (pandas), then built a Power BI dashboard with 12 DAX measures and slicers for grade, term, purpose and state.",
    outcome: "13.8% of loans went bad ($28.2M lost). Loan grade was the strongest risk signal: 5.7% of grade A loans defaulted vs. 31.3% of grade G.",
    screenshot: "/loan-dashboard.png",
    screenshotAlt:
      "Power BI dashboard: 39K applications, $436M funded, 13.8% bad loans; " +
      "bad-loan rate rises from about 6% for grade A to 31% for grade G; " +
      "slicers for grade, term, purpose and state",
  },
  {
    id: "upwork-agent",
    tag: "AUTOMATION · AI",
    category: "automation",
    aiBuilt: true,
    problem: "Every Upwork job post needs its own tailored proposal, written from scratch.",
    approach: "A Python agent reads the job post and drafts a tailored proposal with the Claude API.",
    outcome: "Each proposal, with a workflow diagram, is saved to Google Docs ready to review and send.",
  },
  {
    id: "daily-briefing",
    tag: "AUTOMATION · AI",
    category: "automation",
    aiBuilt: true,
    problem: "Email, calendar and news were spread across several accounts every morning.",
    approach: "A scheduled GitHub Actions job pulls unread Gmail from each account, the day's Google Calendar and news headlines, and has Claude write a briefing.",
    outcome: "One HTML briefing email a day; replying to it lets Claude answer or delete messages in the right account.",
  },
  {
    id: "portfolio",
    tag: "WEB · BACKEND",
    aiBuilt: true,
    problem: "Site content had to be editable without a code change or redeploy.",
    approach: "React + Vite front end on a FastAPI serverless API (Vercel), with content in Postgres edited through a login-protected admin panel.",
    outcome: "Content changes go live from /admin, behind rate limiting and strict security headers.",
  },
];

/* ── TESTIMONIALS ─────────────────────────────────────────────────────────────
   Intentionally empty. Add only real, attributable quotes you have permission
   to publish — the section renders nothing while this list is empty.
   Shape: { quote, name, role, org }                                         */

export const TESTIMONIALS = [];

/* ── INTERESTS ────────────────────────────────────────────────────────────────
   The "beyond work" section. Facts here come from Anup directly — training
   since early 2017, breaks for the first COVID wave, an ACL reconstruction
   and a torn right lateral deltoid. Don't embellish them.
   Set `photo` to "" to run the section text-only.                          */

export const INTERESTS = {
  eyebrow: "// beyond work",
  title: "Training",
  body: [
    "I've been training since early 2017 — bodybuilding and general fitness.",
    "The only real breaks have been the first wave of COVID and two injuries: " +
    "an ACL reconstruction and a torn right lateral deltoid. I came back from " +
    "both, and have been consistent either side of them.",
  ],
  facts: [
    { label: "Training since", value: "2017" },
    { label: "Longest breaks", value: "COVID · ACL reconstruction · delt tear" },
  ],
  /* Up to two photos, rendered side by side. `src` is the path without an
     extension — each needs a .webp and a .jpg in public/. Leave the array
     empty to run the section text-only. */
  photos: [
    { src: "/training-1", alt: "Anup Katuwal at the gym, holding a back double-biceps pose" },
    { src: "/training-2", alt: "Anup Katuwal, physique progress photo" },
  ],
};

/* ── AGGREGATE ────────────────────────────────────────────────────────────────
   The full content document, in the same shape the admin panel edits and the
   API stores. Order of keys here defines the order sections appear in /admin. */

export const DEFAULT_CONTENT = {
  SITE,
  ABOUT,
  ABOUT_SPEC,
  STACK,
  PRIMARY_SKILLS,
  SKILLS,
  EXPERIENCES,
  EDUCATION,
  TRAINING,
  CERTIFICATIONS,
  FOUNDATIONS,
  COURSES,
  RESUME_HIGHLIGHTS,
  SKILL_MATRIX,
  TESTIMONIALS,
  PROJECTS,
  PROJECT_NOTES,
  RESEARCH,
  INTERESTS,
};
