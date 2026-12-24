# InviteCraft

Create, customise, print and share invitation cards. The app is a static site: everything, including PDF export, runs in the browser. There is no backend, no account and no API key.

- 51 original, fully editable templates in 19 categories
- Drag-and-drop editor with 76 recolourable decorations, 14 shapes, 10 borders and 12 patterns
- Print-ready vector PDF, 300 DPI PNG and JPG, and SVG
- Designs saved in the browser with IndexedDB, plus import and export as a file

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run build` | Production build, then one static HTML file per page |
| `npm run preview` | Serves `dist` the way GitHub Pages does |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright). First run `npx playwright install chromium` |
| `npm run templates` | Rebuilds template and artwork JSON from `scripts/templates` |
| `npm run previews` | Redraws all preview pictures |

## Before you publish

1. Set a contact address: repository variable `CONTACT_EMAIL` (see [Deployment](docs/DEPLOYMENT.md)).
2. Have someone qualified review the privacy policy and terms in `src/pages/Legal`.
3. Check the planned prices in `src/data/pricing.json`.
4. Read the note on commercial use in [Deployment](docs/DEPLOYMENT.md#commercial-use).

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [Deployment](docs/DEPLOYMENT.md) · [User guide](docs/USER_GUIDE.md) · [Future backend](docs/FUTURE_BACKEND.md)

Fonts are subsets of open fonts under the SIL Open Font License (`public/fonts/OFL.txt`).
