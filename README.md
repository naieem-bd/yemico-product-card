# Yemico product card

A small shop demo built around one reusable product card for fresh produce, with a cart and a checkout.

**Live site: [yemico-product-card.vercel.app](https://yemico-product-card.vercel.app)**

<p>
  <img src="docs/screenshots/desktop.png" alt="Five product cards on a desktop screen. The Origin panel of the orange is open." width="550">
  <img src="docs/screenshots/phone.png" alt="The gooseberry card on a phone, with the orange card below it." width="231">
</p>

**This is a demo.** The prices, ratings and product texts are sample data, and the producer profiles are
placeholders until Yemico supplies them. No real orders are taken: nothing is saved, sent, charged or delivered.

## How the product card was improved

The original card showed a product well, but a customer could only look at it. The new card keeps its structure
and adds what is needed to choose and buy.

**Kept:** the yellow frame, the producer at the top left, the name and minimum order in the middle, a large
image, and a row of three boxes below it.

**Moved:** the rating and the Organic label are now on the image. The serial number and date are in the Origin
panel, because few customers need them at first sight.

| Added                                  | Why                                                                   |
| -------------------------------------- | --------------------------------------------------------------------- |
| 360° view                              | Customers can look at the product from all sides, as in a shop        |
| Producer, quality, origin, prepare     | Answers questions without leaving the card or making it longer        |
| Price, quantity and a total            | The cost is clear before anything is added                            |
| "Add to cart" and "Buy now"            | One path for several products, and a shorter one for a single product |
| Favorite and share                     | Easy to find a product again, or to send it to someone                |
| One layout from 320px phones to laptop | The same card works one, two or three per row                         |

## Features

- **360° view:** turn the fruit by dragging, by touch, or with a slider that also works with the arrow keys.
- **Info panels:** one is open at a time, and Escape closes it.
- **Quantity:** 1 to 99 KG. Once a product is in the cart, the card and the cart always show the same number.
- **Cart:** a drawer with quantities, totals and 60 taka delivery per order. It survives a refresh.
- **Checkout:** for the whole cart, or for one product with "Buy now", which leaves the cart unchanged. Payment
  is cash on delivery.
- **Share:** opens the share menu of the device, or copies a link to the card such as `/#orange`.

The fruits are SVG drawings made by our own code, not photos. `drawFruit.ts` calculates the shapes, and
`fruitStyles.ts` holds the look of each product id. A new product gets a neutral fruit until its id is added there.

## Stack

Next.js 16 (App Router), React 19, TypeScript 6 in strict mode, Tailwind CSS 4, Zustand 5 for the cart and
favorites, and Zod 4 for validation. Tests use Vitest, Testing Library, Playwright and axe.

## Setup

Use Node 22.12 or newer. The built site also runs on Node 20.9, but the test tools need 22.12.

```bash
npm ci
npm run dev
```

Then open http://localhost:3000. The first start downloads the Anek Bangla font from Google Fonts, so it needs
an internet connection.

| Script             | What it does                                              |
| ------------------ | --------------------------------------------------------- |
| `npm run dev`      | Starts the development server                             |
| `npm run build`    | Builds for production                                     |
| `npm start`        | Serves the production build                               |
| `npm run check`    | Checks formatting, lint and types, then tests and builds  |
| `npm test`         | Runs only the unit tests                                  |
| `npm run test:e2e` | Builds the site and runs the end-to-end tests (see below) |
| `npm run format`   | Formats every file with Prettier                          |

No environment variable is required. `PRODUCTS_API_URL` is optional: the http(s) address of a JSON list shaped
like `data/products.json`. To set it locally, copy `.env.example` to `.env.local` before you build.

## Architecture

```
data/products.json   the products
src/
  app/               pages, layout, error and not-found pages, sharing image
  features/
    products/        data loading, validation, product card, fruit drawings
    cart/            cart store, calculations, drawer
    favorites/       favorites store and button
    checkout/        form, validation, Server Action, confirmation
  components/        shared interface parts and the header
  lib/               money, dates, safe storage, constants
tests/               end-to-end tests (unit tests are next to the code)
```

Each feature keeps its own interface, state and logic. The shared parts in `components/ui` and `lib` never
import from a feature.

### How each part is rendered

| Part                                               | Method                         | Why                                                   |
| -------------------------------------------------- | ------------------------------ | ----------------------------------------------------- |
| `/`                                                | Static, refreshed hourly (ISR) | As fast as a static page, but prices stay current     |
| Card frame, name and rating                        | Server Components              | They never change in the browser                      |
| 360° view, panels, quantity, cart, favorite, share | Small Client Components        | Turning one fruit renders nothing else                |
| Cart drawer                                        | Client, loaded when needed     | Visitors who never open it do not download it         |
| `/checkout`                                        | Rendered for each request      | "Buy now" reads the product and quantity from the URL |
| Place order                                        | Server Action                  | The server must check the order itself                |
| `/checkout/success`                                | Static, with a client part     | The order is only known in the browser                |

## Data flow

`getProducts()` in `src/features/products/api.ts` runs only on the server and is the only way to read products:

1. It fetches `PRODUCTS_API_URL`, waits at most 5 seconds and keeps the response for an hour.
2. It validates the response with Zod. The TypeScript types come from the same schema.
3. If the request fails or the data is not valid, it logs a short warning and uses the copy of
   `data/products.json` that was bundled with the site. It also uses that copy when the variable is not set.

The browser saves only ids: a quantity per product id for the cart, and a list of ids for favorites. Names,
prices and totals always come from the product data, so a saved cart never holds an old price.

### Changing a price without a redeploy

On the live site, `PRODUCTS_API_URL` is the raw GitHub address of `data/products.json` on `main`. To change a
price, change that file on `main`:

- **The new price appears through ISR, usually within about an hour.** The first visit after that hour starts
  the refresh and can still see the old price. The next visit sees the new one.
- **Vercel skips the build** if `data/products.json` is the only file that changed since the last deployment.
  This is the `ignoreCommand` in `vercel.json`. If anything else changed, or the last deployment is not known,
  it builds as usual.
- **The bundled copy is updated with the next deployment.** Until then, the site shows the older prices if
  GitHub cannot be reached when it refreshes.

### What happens to an order

1. The browser checks the form, then sends the delivery details, product ids, quantities and the total on the
   screen to the Server Action `placeOrder`.
2. The server checks everything again and calculates the total from its own product data.
3. If the totals differ, the order is not placed. The page shows the current prices and keeps the form.
4. Otherwise the browser keeps a summary without delivery details, so the success page survives a refresh. An
   order from the cart also empties the cart.

A real shop would save the order at the end of `placeOrder` in `src/features/checkout/actions.ts`.

## Security

- Form input, links, saved browser data and fetched products are all treated as untrusted and checked with Zod.
- The server never accepts a price. A request that contains one is rejected.
- Delivery details are only checked. They are never stored, logged, returned or put in a URL.
- `next.config.ts` sends a Content Security Policy and headers that block frames, file type guessing and unused
  browser features such as the camera.

**One trade-off:** the policy allows inline scripts, because Next.js puts page data in them. The strict
alternative, a nonce, would make every page dynamic and end ISR. Injected scripts are prevented by React, which
escapes all text, and the code never uses `dangerouslySetInnerHTML`. The policy still blocks scripts from other
sites, and background requests to them.

## Accessibility

- A whole order works with only the keyboard, and the focus is always visible.
- The cart drawer keeps the focus inside, closes with Escape and returns the focus to the button that opened it.
- Icon buttons have names, form errors are connected to their fields, and reduced motion is respected.
- axe finds no WCAG 2.2 AA problems on the pages, panels and cart that the tests open.

## Tests

Unit tests cover the data, money, cart and checkout logic and the interactive components. The end-to-end tests
need their browsers once:

```bash
npx playwright install chromium webkit
npm run test:e2e
```

They run against the production build, in desktop Chromium and in phone-sized Chromium and WebKit. They cover
the card, the cart, both ways to order, security headers, sharing tags, accessibility, and the layout from 320
to 1440px and at 200% zoom. Every test also fails on a console error, a hydration problem or a violation of the
security policy.

GitHub Actions runs `npm run check` and `npm run test:e2e` on every pull request and every push to `main`.

## Measured results

Lighthouse 12.8.2 against the production build on a laptop, 16 December 2026, before the sharing tags were
added. Each number is the median of three runs.

| Page                 | Device  | Performance | Accessibility | Best practices | SEO | LCP   | CLS | Blocking time |
| -------------------- | ------- | ----------- | ------------- | -------------- | --- | ----- | --- | ------------- |
| `/`                  | Mobile  | 92          | 100           | 100            | 100 | 3.3 s | 0   | 38 ms         |
| `/`                  | Desktop | 100         | 100           | 100            | 100 | 0.7 s | 0   | 0 ms          |
| `/checkout`, empty   | Mobile  | 91          | 100           | 100            | 60  | 3.5 s | 0   | 39 ms         |
| `/checkout`, empty   | Desktop | 100         | 100           | 100            | 60  | 0.7 s | 0   | 0 ms          |
| `/checkout`, Buy now | Mobile  | 92          | 100           | 100            | 60  | 3.3 s | 0   | 109 ms        |
| `/checkout`, Buy now | Desktop | 100         | 100           | 100            | 60  | 0.6 s | 0   | 0 ms          |

- **Mobile misses two targets:** a score of 95 and an LCP of 2.5 seconds. These are Lighthouse's default,
  calculated numbers for a slow phone. When Lighthouse really slows down the connection and processor, LCP on
  `/` is 1.8 seconds.
- The fonts are half of the download: 195 of 392 KB. The Bengali file alone is 153 KB, and the page needs it
  only for the `৳` sign. Loading it later did not make `/` or Buy now faster.
- The SEO score of `/checkout` is low on purpose: the page asks search engines not to list it.
- Lighthouse cannot measure INP. In a separate test with the processor slowed down four times, the slowest
  interaction took 40 ms.

## Known limits

- There are no accounts, confirmation emails, online payments or limits on the number of requests.
- The cart and favorites stay in one browser, and open tabs do not update each other.
- The products are drawings. Photos from another site would need that site added to `img-src` in `next.config.ts`.
