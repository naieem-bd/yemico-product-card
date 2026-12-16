import {
  addToCart,
  expect,
  getCard,
  getDrawer,
  getQuantity,
  openPage,
  test,
  waitUntilInteractive,
} from "./fixtures";

test("adds, changes, restores and removes a product", async ({ page }) => {
  await openPage(page, "/");
  const card = getCard(page, "Orange");
  const drawer = getDrawer(page);
  const line = drawer.getByRole("listitem", { name: "Orange" });

  // The card keeps its own quantity until the product is in the cart.
  await card.getByRole("button", { name: "Add 1 KG of Orange" }).click();
  await expect(card.getByText("৳440", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open cart, empty" })).toBeVisible();
  await addToCart(page, "Orange");
  await expect(getQuantity(line, "Orange")).toHaveText("2 KG");

  // Changed in the drawer, shown on the card.
  await line.getByRole("button", { name: "Add 1 KG of Orange" }).click();
  await expect(line.getByText("৳660", { exact: true })).toBeVisible();
  await expect(drawer.getByText("৳720", { exact: true })).toBeVisible();
  await drawer.getByRole("button", { name: "Close cart" }).click();
  await expect(getQuantity(card, "Orange")).toHaveText("3 KG");

  // Changed on the card, shown in the drawer.
  await card.getByRole("button", { name: "Reduce Orange by 1 KG" }).click();
  await card.getByRole("button", { name: "View cart, Orange" }).click();
  await expect(getQuantity(line, "Orange")).toHaveText("2 KG");

  await page.reload();
  await waitUntilInteractive(page);
  await expect(drawer).toBeHidden();
  await expect(getQuantity(card, "Orange")).toHaveText("2 KG");
  await page.getByRole("button", { name: "Open cart, products: 1" }).click();
  await expect(getQuantity(line, "Orange")).toHaveText("2 KG");

  await line.getByRole("button", { name: "Remove Orange" }).click();
  await expect(drawer.getByRole("heading", { name: "Nothing here yet" })).toBeVisible();
  await drawer.getByRole("button", { name: "Close cart" }).click();
  await expect(getQuantity(card, "Orange")).toHaveText("1 KG");
  await expect(card.getByRole("button", { name: "Add to cart, Orange" })).toBeVisible();
});

test("keeps focus in the drawer, closes with Escape and returns focus", async ({ page }) => {
  await openPage(page, "/");
  await addToCart(page, "Orange");
  const drawer = getDrawer(page);
  await expect(drawer.getByRole("button", { name: "Close cart" })).toBeFocused();

  // More presses than the drawer has controls, in both directions. Between rounds the focus may
  // leave for the browser itself, which the page sees as the body.
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let press = 0; press < 10; press++) {
      await page.keyboard.press(key);
      const inside = await page.evaluate(
        () =>
          document.activeElement === document.body ||
          document.activeElement?.closest("dialog") != null,
      );
      expect(inside).toBe(true);
    }
  }

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("button", { name: "View cart, Orange" })).toBeFocused();
});

test("downloads the drawer only when it is needed", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") scripts.push(response.text());
  });
  // Only the code of the drawer has this label.
  const isDrawerLoaded = async () =>
    (await Promise.all(scripts)).some((script) => script.includes("Close cart"));

  await openPage(page, "/");
  await page.waitForLoadState("networkidle");
  expect(scripts.length).toBeGreaterThan(0);
  expect(await isDrawerLoaded()).toBe(false);

  await page.getByRole("button", { name: "Open cart, empty" }).click();
  await expect(getDrawer(page)).toBeVisible();
  expect(await isDrawerLoaded()).toBe(true);
});
