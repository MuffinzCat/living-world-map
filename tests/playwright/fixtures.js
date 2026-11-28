import { test as base, expect } from "@playwright/test";

export const test = base.extend({
  application: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(`pageerror: ${error.message}`));
    page.on("console", message => {
      if (message.type() === "error") errors.push(`console: ${message.text()}`);
    });
    page.on("response", response => {
      if (response.status() >= 400) errors.push(`response ${response.status()}: ${response.url()}`);
    });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByRole("img", { name: "Fantasy world map" })).toBeVisible();
    await expect(page.locator("#status")).not.toContainText("Could not load");
    await use({ page, errors });
    expect(errors, "Unexpected browser or resource errors").toEqual([]);
  },
});

export { expect };

export async function mapPoint(page, x, y) {
  return page.locator("#map").evaluate((map, point) => {
    const svgPoint = map.createSVGPoint();
    svgPoint.x = point.x;
    svgPoint.y = point.y;
    const screenPoint = svgPoint.matrixTransform(map.getScreenCTM());
    return { x: screenPoint.x, y: screenPoint.y };
  }, { x, y });
}

export async function worldData(page) {
  return page.locator("#world-data").evaluate((element) => JSON.parse(element.value));
}
