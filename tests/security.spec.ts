import { expect, test } from "./fixtures";

for (const path of ["/", "/checkout", "/checkout/success", "/missing-page", "/icon.svg"]) {
  test(`sends the security headers for ${path}`, async ({ request }) => {
    const headers = (await request.get(path)).headers();
    const policy = headers["content-security-policy"]?.split("; ");

    expect(policy).toEqual([
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self'",
      "img-src 'self'",
      "font-src 'self'",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ]);
    expect(headers).toMatchObject({
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": expect.stringContaining("camera=()"),
    });
    expect(headers).not.toHaveProperty("x-powered-by");
  });
}

test("keeps the home page on ISR, checkout per request and the success page static", async ({
  request,
}) => {
  const getCacheControl = async (path: string) =>
    (await request.get(path)).headers()["cache-control"];

  expect(await getCacheControl("/")).toContain("s-maxage=3600,");
  expect(await getCacheControl("/checkout")).toContain("no-store");
  expect(await getCacheControl("/checkout/success")).toContain("s-maxage=31536000");
});
