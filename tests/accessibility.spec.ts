import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import {
  addToCart,
  delivery,
  expect,
  fillDelivery,
  getCard,
  getDrawer,
  getSummary,
  openPage,
  placeOrder,
  test,
} from "./fixtures";

// Without this, axe can measure a color halfway through a transition.
test.use({ contextOptions: { reducedMotion: "reduce" } });

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  const found = violations.flatMap(({ id, nodes }) =>
    nodes.map(({ target, failureSummary }) => `${id}: ${target.join(" ")}\n${failureSummary}`),
  );
  expect(found).toEqual([]);
}

test.describe("axe finds nothing on", () => {
  test("the home page", async ({ page }) => {
    await openPage(page, "/");
    await expectNoViolations(page);
  });

  test("an open panel", async ({ page }) => {
    await openPage(page, "/");
    await getCard(page, "Orange").getByRole("button", { name: "Origin" }).click();
    await expect(page.getByRole("region", { name: "Origin" })).toBeVisible();
    await expectNoViolations(page);
  });

  test("the empty cart", async ({ page }) => {
    await openPage(page, "/");
    await page.getByRole("button", { name: "Open cart, empty" }).click();
    await expect(getDrawer(page)).toBeVisible();
    await expectNoViolations(page);
  });

  test("the filled cart", async ({ page }) => {
    await openPage(page, "/");
    await addToCart(page, "Orange");
    await expectNoViolations(page);
  });

  test("checkout with errors", async ({ page }) => {
    await openPage(page, "/checkout?product=orange&quantity=2");
    await placeOrder(page);
    await expect(page.getByLabel("Full name")).toBeFocused();
    await expectNoViolations(page);
  });

  test("the success page", async ({ page }) => {
    await openPage(page, "/checkout?product=orange&quantity=2");
    await fillDelivery(page);
    await placeOrder(page);
    await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
    await expectNoViolations(page);
  });

  test.describe("the not-found page", () => {
    test.use({ allowedErrors: [/status of 404/] });

    test("with a link back", async ({ page }) => {
      await openPage(page, "/missing-page");
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
      await expectNoViolations(page);
    });
  });
});

/** Presses Tab until the element has focus, and checks that the focus can be seen. */
async function tabTo(page: Page, element: Locator) {
  await expect(element).toBeVisible();
  await expect(async () => {
    await page.keyboard.press("Tab");
    await expect(element).toBeFocused({ timeout: 1 });
  }).toPass({ intervals: [0] });
  await expect(element).not.toHaveCSS("outline-style", "none");
}

test("a whole order works with only the keyboard", async ({ page }, testInfo) => {
  // Phones have no Tab key, and WebKit skips links unless the visitor changes a setting.
  test.skip(testInfo.project.name !== "desktop-chromium");

  await openPage(page, "/");
  const card = getCard(page, "Orange");
  await tabTo(page, card.getByRole("slider"));
  await page.keyboard.press("ArrowRight");
  await tabTo(page, card.getByRole("button", { name: "Add 1 KG of Orange" }));
  await page.keyboard.press("Enter");
  await tabTo(page, card.getByRole("button", { name: "Add to cart, Orange" }));
  await page.keyboard.press("Enter");

  const drawer = getDrawer(page);
  await tabTo(page, drawer.getByRole("button", { name: "Add 1 KG of Orange" }));
  await page.keyboard.press("Space");
  await tabTo(page, drawer.getByRole("link", { name: "Go to checkout" }));
  await page.keyboard.press("Enter");

  await expect(getSummary(page).getByText("3 KG at ৳220")).toBeVisible();
  await tabTo(page, page.getByLabel("Full name"));
  await page.keyboard.type(delivery.name);
  await tabTo(page, page.getByLabel("Mobile number"));
  await page.keyboard.type(delivery.phone);
  await tabTo(page, page.getByLabel("Address"));
  await page.keyboard.type(delivery.address);
  await tabTo(page, page.getByRole("button", { name: "Place order" }));
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
  await tabTo(page, page.getByRole("link", { name: "Back to products", exact: true }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Fresh produce" })).toBeVisible();
});
