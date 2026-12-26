# Toran Cards

Create, customise, print and share invitation cards. The app is a static site: everything, including PDF export, runs in the browser. It needs no backend and no API key. Accounts with Google sign-in can be switched on with a free Firebase project.

- 80 original, fully editable templates in 21 categories, including two-page wedding cards
- Drag-and-drop editor with 117 recolourable decorations, 14 shapes, 10 borders and 13 patterns
- Print-ready vector PDF, 300 DPI PNG and JPG, and SVG
- Designs saved in the browser with IndexedDB, plus import and export as a file
- Optional accounts: sign up with Google, and keep finished cards and drafts on every device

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
| `npm run test:accounts` | Security rules and sign-in, in the Firebase emulators. Needs Java 21 |
| `npm run templates` | Rebuilds template and artwork JSON from `scripts/templates` |
| `npm run previews` | Redraws all preview pictures |

## Before you publish

1. To offer accounts, follow [Accounts](docs/ACCOUNTS.md).
2. Set a contact address: repository variable `CONTACT_EMAIL` (see [Deployment](docs/DEPLOYMENT.md)).
3. Have someone qualified review the privacy policy and terms in `src/pages/Legal`.
4. Check the planned prices in `src/data/pricing.json`.
5. Read the note on commercial use in [Deployment](docs/DEPLOYMENT.md#commercial-use).

## Documentation

[Accounts](docs/ACCOUNTS.md) · [Architecture](docs/ARCHITECTURE.md) · [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [Deployment](docs/DEPLOYMENT.md) · [User guide](docs/USER_GUIDE.md) · [Future backend](docs/FUTURE_BACKEND.md)

Fonts are subsets of open fonts under the SIL Open Font License (`public/fonts/OFL.txt`).
