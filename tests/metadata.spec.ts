import { expect, openPage, test } from "./fixtures";

const IMAGE_PATH = "/opengraph-image.png";

test("describes the site for shared links", async ({ page, request }) => {
  await page.goto("/");
  const getContent = (name: string) =>
    page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute("content");

  expect(await getContent("og:title")).toBe("Yemico | Fresh produce");
  expect(await getContent("og:description")).toContain("demo shop");
  expect(await getContent("og:image:alt")).toBeTruthy();
  expect(await getContent("og:image:width")).toBe("1200");
  expect(await getContent("og:image:height")).toBe("630");
  expect(await getContent("twitter:card")).toBe("summary_large_image");

  // Only the path, because the domain of the tags is the production one.
  const { pathname, search } = new URL((await getContent("og:image")) ?? "");
  expect(pathname).toBe(IMAGE_PATH);
  expect(await getContent("twitter:image")).toContain(IMAGE_PATH);

  const image = await request.get(pathname + search);
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toBe("image/png");
});

test("does not download the sharing image with the page", async ({ page }) => {
  const paths: string[] = [];
  page.on("request", (request) => paths.push(new URL(request.url()).pathname));

  await openPage(page, "/");
  await page.waitForLoadState("networkidle");

  expect(paths).toContain("/");
  expect(paths).not.toContain(IMAGE_PATH);
});
