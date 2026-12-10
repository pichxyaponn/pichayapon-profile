import { expect, test } from "@playwright/test";

test("meta is correct", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Pichayapon • pichxyaponn");
});

test("project preview cards render cleanly with no dead external links", async ({
  page,
  request
}) => {
  await page.goto("/");

  const projects = page.locator("#projects");

  const expectedPreviews = [
    {
      title: "Digital Storefront",
      href: "/projects/digital-storefront-preview.png"
    },
    {
      title: "Student Group Savings",
      href: "/projects/nisit-savings-preview.png"
    }
  ];

  for (const { title, href } of expectedPreviews) {
    const heading = projects.getByRole("heading", { name: title, exact: true });
    await expect(heading).toBeVisible();

    // Ensure the project card itself is not wrapped in an external anchor.
    const enclosingAnchorCount = await heading.locator("xpath=ancestor::a").count();
    expect(enclosingAnchorCount).toBe(0);

    const previewLink = projects.locator(`a[href="${href}"]`);
    await expect(previewLink).toBeVisible();
    await expect(previewLink).toHaveAttribute("target", "_blank");
    await expect(previewLink).toHaveAttribute("rel", /noopener/);
    await expect(previewLink).toHaveAttribute("aria-label", new RegExp(title));

    const img = previewLink.locator("img");
    await expect(img).toBeVisible();
    const naturalWidth = await img.evaluate(
      (el: HTMLImageElement) => el.complete && el.naturalWidth
    );
    expect(naturalWidth).toBeGreaterThan(0);

    const fullImageRes = await request.get(href);
    expect(fullImageRes.status()).toBe(200);
    expect(fullImageRes.headers()["content-type"]).toContain("image/png");
  }

  const html = await page.content();
  expect(html).not.toContain("nisit-savings.pichayapon.com");
  expect(html).not.toContain("xent-shop.xentinal.net");
});
