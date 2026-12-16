# Yemico product card

A small shop demo built around one reusable product card for fresh produce, with a cart, favorites and a
checkout. No real orders are taken.

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript 6 in strict mode
- Tailwind CSS 4
- Zustand 5 for the cart and favorites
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

## Product card

Each card has:

- A fruit that turns by dragging, by touch or with the slider, which also works with the arrow keys.
- Four info panels (producer, quality, origin and prepare). One is open at a time, and Escape closes it.
- A quantity from 1 to 99 KG, with a total that follows it.
- A favorite button.
- A share button. It opens the device share menu, or copies a link to the card such as `/#orange`.

The frame, name, rating and Organic label are Server Components. The viewer, panels,
quantity, share and favorite buttons are small Client Components. Each viewer keeps its own
angle, so turning one fruit does not render anything else.

The fruits are SVG drawings, not photos. `drawFruit.ts` calculates the shapes, and `fruitStyles.ts` holds the
colors and settings for each product id. A product without settings gets a neutral fruit, so to give a new
product its own look, add its id there.

## Cart and favorites

- "Add to cart" adds the quantity on the card and opens the cart drawer. After that, the card and the cart
  always show the same quantity.
- The badge counts different products, not kilograms.
- Delivery is 60 taka per order. An empty cart has no delivery charge.

There are two Zustand stores, `src/features/cart/store.ts` and `src/features/favorites/store.ts`. The cart
saves only a quantity per product id, and favorites save only ids. Names and prices always come from
`getProducts()`: the header reads it on the server and passes the id, name and price of each product to the
cart. A saved product that is no longer sold is left out of the lines, the badge and the total.

Both stores are saved in `localStorage` with a version number. Saved data is checked when it loads: invalid
entries are dropped, valid ones stay, and data from another version is ignored. If storage is blocked or full,
everything still works until the page is closed. Open tabs do not update each other.

The calculations are plain functions in `src/features/cart/cart.ts`. The drawer uses the native `<dialog>`
element, and its code is downloaded only when someone is about to open it.

## Checkout

There are two ways to order, and both use the page `/checkout`:

- "Go to checkout" in the cart orders the whole cart. The order follows the cart if it changes in the drawer.
- "Buy now" on a card opens `/checkout?product=orange&quantity=2`. It orders only that product and never
  changes the cart. If the link is not valid, the page is empty. It does not fall back to the cart.

What happens after "Place order":

1. The browser checks the form with the Zod schema in `src/features/checkout/schema.ts`.
2. It sends the delivery details, product ids, quantities and the total on the screen to the Server Action
   `placeOrder`. A request that also contains a price is rejected.
3. The server checks everything again with the same schema and calculates the total from `getProducts()`.
4. If that is not the total on the screen, the order is not placed. The page gets the current prices, shows
   the new total and keeps the form, so the customer can confirm.
5. Otherwise the products, quantities, total and order type go into `sessionStorage` for
   `/checkout/success`, which survives a refresh. A cart order empties the cart. The checkout leaves the
   browser history, so the Back button cannot send the order again.

### What makes it a demo

- Orders are not saved or sent to anyone, and nothing is delivered or charged.
- The delivery details are only checked. They are never stored, logged or returned. `next.config.ts` turns
  off the logging of Server Actions, because `next dev` would print them in the terminal.
- Cash on delivery is the only way to pay.
- There are no accounts, emails or limits on the number of requests.

A real shop would save the order at the end of `placeOrder` in `src/features/checkout/actions.ts`, with a
key that makes sure that the same order is saved only once.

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
