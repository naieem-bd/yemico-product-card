import { expect, getCard, openPage, test, waitUntilInteractive } from "./fixtures";

test("opens and closes the panels with the keyboard", async ({ page }) => {
  await openPage(page, "/");
  const card = getCard(page, "Orange");
  const panel = card.getByRole("region");
  const quality = card.getByRole("button", { name: "Quality" });
  const origin = card.getByRole("button", { name: "Origin" });

  await quality.focus();
  await page.keyboard.press("Enter");
  await expect(quality).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toHaveAccessibleName("Quality");

  // Opening another panel replaces the first one.
  await origin.focus();
  await page.keyboard.press("Space");
  await expect(panel).toHaveCount(1);
  await expect(panel).toHaveAccessibleName("Origin");
  await expect(panel.getByText("Sylhet, Bangladesh")).toBeVisible();

  await panel.getByRole("button", { name: "Close" }).focus();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(origin).toBeFocused();
});

test("turns one fruit by slider and by drag, and changes nothing else", async ({ page }) => {
  await openPage(page, "/");
  const card = getCard(page, "Orange");
  const image = card.getByRole("img", { name: "Orange, three pieces" });
  const slider = card.getByRole("slider", { name: "Turn Orange" });

  // Once this works, React is completely done with the first render.
  const start = await image.innerHTML();
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "58 degrees");
  expect(await image.innerHTML()).not.toBe(start);

  // Notes where the page changes: the id of the card, or "outside".
  const changes = await page.evaluateHandle(() => {
    const places = new Set<string>();
    new MutationObserver((mutations) => {
      for (const { target } of mutations) {
        const element = target instanceof Element ? target : target.parentElement;
        places.add(element?.closest("article")?.id ?? "outside");
      }
    }).observe(document.body, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });
    return places;
  });

  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "59 degrees");
  const afterSlider = await image.innerHTML();

  await image.scrollIntoViewIfNeeded();
  const box = await image.boundingBox();
  if (!box) throw new Error("The fruit is not visible");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 100, y, { steps: 5 });
  await page.mouse.up();
  // 59 degrees and 0.9 for each pixel.
  await expect(slider).toHaveValue("149");
  expect(await image.innerHTML()).not.toBe(afterSlider);

  expect(await changes.evaluate((places) => [...places])).toEqual(["orange"]);
});

test("remembers favorites after a refresh", async ({ page }) => {
  await openPage(page, "/");
  await page.getByRole("button", { name: "Add Orange to favorites" }).click();
  const remove = page.getByRole("button", { name: "Remove Orange from favorites" });
  await expect(remove).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await waitUntilInteractive(page);
  await expect(remove).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Add Tomato to favorites" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await remove.click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Add Orange to favorites" })).toBeVisible();
});
