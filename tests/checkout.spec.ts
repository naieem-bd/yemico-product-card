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

test("orders the cart, from the card to the success page", async ({ page }) => {
  await openPage(page, "/");
  await addToCart(page, "Orange");
  await getDrawer(page).getByRole("button", { name: "Close cart" }).click();
  await addToCart(page, "Tomato");
  await getDrawer(page).getByRole("link", { name: "Go to checkout" }).click();

  // 220 + 80 + 60 for delivery.
  await expect(getSummary(page).getByText("৳360", { exact: true })).toBeVisible();
  await fillDelivery(page);
  await placeOrder(page);

  const message = "Orange 1 KG, Tomato 1 KG. Keep ৳360 in cash ready for the rider.";
  await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
  await expect(page.getByText(message)).toBeVisible();
  await expect(page.getByRole("button", { name: "Open cart, empty" })).toBeVisible();
  await expect(page).toHaveURL("/checkout/success");

  const saved = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  for (const detail of Object.values(delivery)) expect(saved).not.toContain(detail);

  await page.reload();
  await expect(page.getByText(message)).toBeVisible();
});

test("orders with Buy now and leaves the cart alone", async ({ page }) => {
  await openPage(page, "/");
  await addToCart(page, "Tomato");
  await getDrawer(page).getByRole("button", { name: "Close cart" }).click();

  const card = getCard(page, "Orange");
  await card.getByRole("button", { name: "Add 1 KG of Orange" }).click();
  await card.getByRole("link", { name: "Buy now, Orange" }).click();
  await expect(getSummary(page).getByRole("listitem")).toHaveCount(1);
  await expect(getSummary(page).getByText("2 KG at ৳220")).toBeVisible();

  await fillDelivery(page);
  await placeOrder(page);

  await expect(page.getByText("Orange 2 KG. Keep ৳500 in cash ready for the rider.")).toBeVisible();
  await page.getByRole("button", { name: "Open cart, products: 1" }).click();
  await expect(getDrawer(page).getByRole("listitem")).toHaveCount(1);
  await expect(getDrawer(page).getByRole("listitem", { name: "Tomato" })).toBeVisible();
});

test("explains invalid details and goes to the first one", async ({ page }) => {
  await openPage(page, "/checkout?product=orange&quantity=2");
  const name = page.getByLabel("Full name");
  const phone = page.getByLabel("Mobile number");
  const address = page.getByLabel("Address");

  await phone.fill("12345");
  await placeOrder(page);

  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription("Enter the name of the person receiving it.");
  await expect(phone).toHaveAccessibleDescription("Enter 11 digits, starting with 01.");
  await expect(address).toHaveAccessibleDescription(
    "Enter a house, road and area so the rider can find it.",
  );

  await fillDelivery(page);
  await expect(phone).toHaveAccessibleDescription("");
  await placeOrder(page);
  await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
});

test("does not place an order when the server has another total", async ({ page }) => {
  await openPage(page, "/checkout?product=orange&quantity=2");
  await fillDelivery(page);

  // Changes the total on its way to the real server, as if the page showed an old price.
  await page.route(
    "**/checkout?*",
    async (route) => {
      const body = route.request().postData() ?? "";
      expect(body).toContain('"seenTotal":500');
      await route.continue({ postData: body.replace('"seenTotal":500', '"seenTotal":400') });
    },
    { times: 1 },
  );
  await placeOrder(page);

  await expect(getSummary(page).getByRole("alert")).toHaveText(
    "Prices have changed since you opened this page. The new total is ৳500. Check your order, then place it again.",
  );
  await expect(page.getByLabel("Full name")).toHaveValue(delivery.name);

  await placeOrder(page);
  await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
});

test("shows nothing to order for a broken Buy now link, even with a full cart", async ({
  page,
}) => {
  await openPage(page, "/");
  await addToCart(page, "Tomato");

  for (const query of [
    "product=orange",
    "quantity=2",
    "product=durian&quantity=2",
    "product=orange&quantity=0",
    "product=orange&quantity=100",
    "product=orange&quantity=1e1",
    "product=orange&product=tomato&quantity=2",
  ]) {
    await openPage(page, `/checkout?${query}`);
    await expect(page.getByRole("heading", { name: "Nothing here yet" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Place order" })).toBeHidden();
  }
});
