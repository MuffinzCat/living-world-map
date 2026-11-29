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
    await expect(page.locator("html")).toHaveAttribute("data-history-ready", "true");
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

export async function applyWorld(page, world) {
  await page.getByRole("button", { name: "World JSON" }).click();
  await page.locator("#world-data").fill(JSON.stringify(world, null, 2));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator(".settlement")).toHaveCount(world.settlements?.length ?? 0);
}

export async function svgDownload(page) {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  let text = "";
  for await (const chunk of stream) text += chunk.toString();
  return { download, text };
}

export function parseSvgViewBox(svg) {
  const match = svg.match(/viewBox="(-?[0-9.]+)\s+(-?[0-9.]+)\s+([0-9.]+)\s+([0-9.]+)"/);
  if (!match) throw new Error("Exported SVG does not contain a viewBox.");
  return {
    x: Number(match[1]),
    y: Number(match[2]),
    width: Number(match[3]),
    height: Number(match[4]),
  };
}

export function parseSvgBackground(svg) {
  const match = svg.match(/<(?:a0:)?rect\b[^>]*class="map-background"[^>]*>/);
  if (!match) throw new Error("Exported SVG does not contain a bounded map background.");
  const attrs = Object.fromEntries([...match[0].matchAll(/([a-zA-Z:-]+)="([^"]+)"/g)].map(value => [value[1], value[2]]));
  return {
    x: Number(attrs.x),
    y: Number(attrs.y),
    width: Number(attrs.width),
    height: Number(attrs.height),
  };
}
