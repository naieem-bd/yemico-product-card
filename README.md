# Yemico product card

A small shop demo built around one reusable product card for fresh produce. It will grow to include a
cart and a demo checkout. No real orders are taken.

So far the project has its foundation (design tokens, header, error pages and quality checks) and its
product data. The home page shows the products as a plain list until the cards are built.

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript 6 in strict mode
- Tailwind CSS 4
- Zod 4 for validation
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

## Product data

`getProducts()` and `getProductById()` in `src/features/products/api.ts` are the only way to read
products, and they run on the server only. They work like this:

1. If `PRODUCTS_API_URL` is set, fetch it. The API has 5 seconds to answer, and its response is cached
   for an hour under the tag `products`.
2. Validate the response with Zod. The TypeScript types come from the same schema.
3. If the address is invalid, the request fails or the data is not valid, log one short warning and use
   `data/products.json` instead. The next refresh tries the API again.

If the variable is not set, the site uses `data/products.json` directly. The home page is static and
refreshes at most once an hour (ISR). Prices are whole taka.

### Environment variable

| Variable           | Required | What it does                                                        |
| ------------------ | -------- | ------------------------------------------------------------------- |
| `PRODUCTS_API_URL` | No       | The http(s) address of a JSON list shaped like `data/products.json` |

To set it locally, copy `.env.example` to `.env.local`. Set it before `npm run build`, because the home
page is first generated during the build.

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
