import { test as base, expect, type Locator, type Page } from "@playwright/test";

type Fixtures = {
  /** Console errors that a test causes on purpose. */
  allowedErrors: RegExp[];
  failOnPageErrors: void;
};

/** Fails every test that causes a console error, a hydration problem or a policy violation. */
export const test = base.extend<Fixtures>({
  allowedErrors: [[], { option: true }],
  failOnPageErrors: [
    async ({ page, allowedErrors }, provide) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      // Not every browser writes a violation to the console when the page catches the error.
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (event) => {
          console.error(`Policy violation: ${event.violatedDirective} ${event.blockedURI}`);
        });
      });

      await provide();

      expect(
        errors.filter((error) => !allowedErrors.some((allowed) => allowed.test(error))),
      ).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Opens a page and waits until React listens, because a press before that would be lost. */
export async function openPage(page: Page, path: string) {
  await page.goto(path);
  await waitUntilInteractive(page);
}

export async function waitUntilInteractive(page: Page) {
  await page.waitForFunction(() =>
    Object.keys(document.querySelector("header button") ?? {}).some((key) =>
      key.startsWith("__reactProps"),
    ),
  );
}

export const getCard = (page: Page, name: string) => page.getByRole("article", { name });
export const getDrawer = (page: Page) => page.getByRole("dialog", { name: "Your cart" });
export const getSummary = (page: Page) =>
  page.getByRole("complementary", { name: "Order summary" });
export const getQuantity = (container: Locator, name: string) =>
  container.getByRole("group", { name: `${name} quantity` });

export async function addToCart(page: Page, name: string) {
  await getCard(page, name)
    .getByRole("button", { name: `Add to cart, ${name}` })
    .click();
  await expect(getDrawer(page)).toBeVisible();
}

export const delivery = {
  name: "Test Customer",
  phone: "01712345678",
  address: "House 1, Road 2, Dhaka",
};

export async function fillDelivery(page: Page) {
  await page.getByLabel("Full name").fill(delivery.name);
  await page.getByLabel("Mobile number").fill(delivery.phone);
  await page.getByLabel("Address").fill(delivery.address);
}

export const placeOrder = (page: Page) => page.getByRole("button", { name: "Place order" }).click();
