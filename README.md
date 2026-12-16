# Yemico product card

A small shop demo built around one reusable product card for fresh produce. It will grow to include a
cart and a demo checkout. No real orders are taken.

So far the project has its foundation: the design tokens, the header, the error pages and the quality
checks.

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript 6 in strict mode
- Tailwind CSS 4
- ESLint 9 and Prettier
- Vitest and Testing Library

## Setup

Use Node 22.12 or newer. The built app also runs on Node 20.9, but the test tools need 22.12.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000.

The first build downloads the Anek Bangla font from Google Fonts, so it needs an internet connection.

## Scripts

| Script                 | What it does                                           |
| ---------------------- | ------------------------------------------------------ |
| `npm run dev`          | Starts the development server                          |
| `npm run build`        | Builds for production                                  |
| `npm start`            | Serves the production build                            |
| `npm run lint`         | Runs ESLint                                            |
| `npm run typecheck`    | Generates route types, then runs TypeScript            |
| `npm run format`       | Formats every file with Prettier                       |
| `npm run format:check` | Checks formatting without changing files               |
| `npm test`             | Runs the unit tests                                    |
| `npm run check`        | Runs formatting, lint, types, tests and build in order |

GitHub Actions runs `npm run check` on every pull request and on every push to `main`.
