import type { Page } from "@playwright/test";
import {
  addToCart,
  expect,
  fillDelivery,
  getCard,
  getDrawer,
  openPage,
  placeOrder,
  test,
} from "./fixtures";

// The not-found page is one of the pages.
test.use({ allowedErrors: [/status of 404/] });

/** Checks the page itself, and everything in it that clips or scrolls its content. */
async function expectNoSidewaysScroll(page: Page) {
  const tooWide = await page.evaluate(() =>
    [...document.querySelectorAll("*")]
      .filter(
        (element) =>
          element === document.documentElement ||
          ["auto", "scroll", "hidden"].includes(getComputedStyle(element).overflowX),
      )
      // Hidden text for screen readers is 1px wide on purpose.
      .filter((element) => element.clientWidth > 1 && element.scrollWidth > element.clientWidth)
      .map((element) => `${element.tagName} ${element.className}`),
  );
  expect(tooWide, `at ${page.url()}`).toEqual([]);
}

for (const { width, perRow } of [
  { width: 320, perRow: 1 },
  { width: 375, perRow: 1 },
  { width: 640, perRow: 1 },
  { width: 768, perRow: 2 },
  { width: 1024, perRow: 3 },
  { width: 1280, perRow: 3 },
  { width: 1440, perRow: 3 },
]) {
  test(`fits every page in ${width}px, with ${perRow} per row`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });

    await openPage(page, "/");
    const tops = await page
      .getByRole("article")
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));
    expect(tops.filter((top) => top === tops[0])).toHaveLength(perRow);
    await getCard(page, "Orange").getByRole("button", { name: "Origin" }).click();
    await expectNoSidewaysScroll(page);

    await page.getByRole("button", { name: "Open cart, empty" }).click();
    await expect(getDrawer(page)).toBeVisible();
    await expectNoSidewaysScroll(page);
    await getDrawer(page).getByRole("button", { name: "Close cart" }).click();

    await addToCart(page, "Pomegranate");
    await expectNoSidewaysScroll(page);

    for (const path of ["/missing-page", "/checkout/success", "/checkout?product=durian"]) {
      await openPage(page, path);
      await expectNoSidewaysScroll(page);
    }

    await openPage(page, "/checkout");
    await placeOrder(page);
    await expect(page.getByLabel("Full name")).toBeFocused();
    await expectNoSidewaysScroll(page);

    await fillDelivery(page);
    await placeOrder(page);
    await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
}

test.describe("at 200% zoom", () => {
  // What a browser does for 200% in a 1280 by 720 window: half the CSS pixels, each twice as large.
  test.use({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2 });

  test("every control of an order stays within reach", async ({ page }) => {
    await openPage(page, "/");
    await getCard(page, "Orange").getByRole("button", { name: "Add 1 KG of Orange" }).click();
    await addToCart(page, "Orange");
    await getDrawer(page).getByRole("button", { name: "Add 1 KG of Orange" }).click();
    await expectNoSidewaysScroll(page);
    await getDrawer(page).getByRole("link", { name: "Go to checkout" }).click();

    await fillDelivery(page);
    await expectNoSidewaysScroll(page);
    await placeOrder(page);
    await expect(page.getByText("Orange 3 KG. Keep ৳720 in cash")).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
});
