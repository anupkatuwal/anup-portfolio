# Anup Katuwal — Portfolio

Full-stack portfolio site showcasing projects, skills, and certifications. Built with a React/Vite frontend and a FastAPI backend. Live at **[anup-katuwal.com.np](https://anup-katuwal.com.np)**.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7 |
| Backend | FastAPI (Python) on Vercel, Neon Postgres |
| Styling | CSS 3 (dark/light mode) |
| Deployment | Vercel (auto-deploy on push) |
| Analytics | Vercel Analytics |

## Project Structure

```
anup-portfolio/
└── anup_portfolio_frontend/
    ├── api/                   # FastAPI backend: contact form, admin, saved content
    ├── scripts/               # Build-time prerendering
    ├── src/
    │   ├── components/        # React components (Hero, Work, Stack, etc.)
    │   ├── data/
    │   │   └── content.js     # Default site content
    │   ├── App.jsx
    │   └── main.jsx
    ├── vite.config.js
    ├── package.json
    └── index.html
```

## Local Setup

### Prerequisites

- Node.js 22+ (required for Vite 7)

### Development

```bash
cd anup_portfolio_frontend
npm install
npm run dev
# App available at http://localhost:5173
```

## Building

```bash
npm run build
# Compiled output in dist/
```

## Deployment

Deployed on **Vercel** with auto-deploy on push to `main`:
1. Push to `github.com/anupkatuwal/anup-portfolio` main branch
2. Vercel automatically rebuilds and deploys to anup-katuwal.com.np

## Editing Content

Edit `anup_portfolio_frontend/src/data/content.js` and push, or sign in at `/admin` to change the live
site without a deploy. Details, backend setup and environment variables are in
[`anup_portfolio_frontend/README.md`](anup_portfolio_frontend/README.md).
