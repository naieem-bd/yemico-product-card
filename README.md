# Yemico product card

A reusable product card for fresh produce, shown in a small demo shop with a cart and checkout.

**Live site: [yemico-product-card.vercel.app](https://yemico-product-card.vercel.app)**

<p>
  <img src="docs/screenshots/desktop.png" alt="Five product cards on a desktop screen. The Origin panel of the orange is open." width="550">
</p>

> This is a demo. Prices, ratings and product texts are sample data, and no real orders are taken.

## What was improved

The original card only showed a product. The new one keeps its yellow frame and layout, and adds what a
customer needs to choose and buy:

- **360° view** by drag, touch or keyboard, drawn as SVG
- **Producer, quality, origin and prepare** panels inside the card
- **Quantity and live total**, always in sync with the cart
- **Add to cart** and **Buy now**, with a demo checkout
- **Favorites and sharing**
- **Responsive layout** with one, two or three cards per row

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zustand and Zod. Tested with Vitest, Testing Library,
Playwright and axe.

## Getting started

Requires Node 22.12 or newer.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. No environment variables are required.

| Command            | What it does                             |
| ------------------ | ---------------------------------------- |
| `npm run check`    | Formatting, lint, types, tests and build |
| `npm run test:e2e` | End-to-end tests                         |

Before the first end-to-end run, install the browsers with `npx playwright install chromium webkit`.

## Structure

```
data/products.json   product data
src/
  app/               pages and layout
  features/          products, cart, favorites, checkout
  components/        shared UI and header
  lib/               helpers
tests/               end-to-end tests
```

## Key decisions

| Part              | Approach                       | Why                                      |
| ----------------- | ------------------------------ | ---------------------------------------- |
| Product page      | Static, refreshed hourly (ISR) | Fast, and prices stay current            |
| Interactive parts | Small Client Components        | Less JavaScript in the browser           |
| Cart drawer       | Loaded when needed             | Keeps the first load light               |
| Checkout          | Rendered per request           | "Buy now" reads the product from the URL |
| Placing an order  | Server Action                  | The server recalculates every price      |

**Product data:** the live site fetches `data/products.json` from GitHub through `PRODUCTS_API_URL` and
validates it with Zod. If that fails, it uses the bundled copy. A price change on `main` appears within
about an hour, without a redeploy.

**Security:** all input is validated on the server, and prices from the browser are never trusted. Delivery
details are never stored or logged. Every page sends a Content Security Policy. It allows inline scripts,
because the stricter option would end ISR.

**Accessibility:** a whole order works with only the keyboard, and the automated axe checks find no problems.

## Lighthouse

Measured on a local production build.

| Page                | Device  | Performance | Accessibility | Best practices | LCP   |
| ------------------- | ------- | ----------- | ------------- | -------------- | ----- |
| Products            | Desktop | 100         | 100           | 100            | 0.7 s |
| Products            | Mobile  | 92          | 100           | 100            | 3.3 s |
| Checkout, "Buy now" | Desktop | 100         | 100           | 100            | 0.6 s |
| Checkout, "Buy now" | Mobile  | 92          | 100           | 100            | 3.3 s |

## Known limits

- No accounts, online payment or saved orders
- The cart and favorites stay in one browser
- On mobile, the Lighthouse score and LCP miss their goals of 95 and 2.5 s
