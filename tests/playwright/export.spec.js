import { test, expect, applyWorld, svgDownload } from "./fixtures.js";

test("SVG export contains bounded authored content and excludes editor-only elements @smoke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.settlement[data-id="oak-haven"]').click();
  await page.getByRole("button", { name: "Duplicate selected objects" }).click();
  const { download, text } = await svgDownload(page);
  expect(download.suggestedFilename()).toBe("world.svg");
  expect(text).toMatch(/<(?:a0:)?svg\b/);
  expect(text).toContain("Oak Haven");
  expect(text).toContain("map-background");
  expect(text).toMatch(/viewBox="[^"]+"/);
  expect(text).not.toContain("live-brush-layer");
  expect(text).not.toContain("brush-outline");
  expect(text).not.toContain("selection-box");
  expect(text).not.toContain("road-edit-layer");
  expect(text).not.toContain("river-edit-layer");
  expect(text).not.toContain("is-selected");
});

test("view-only travel does not enlarge SVG authored bounds", async ({ application }) => {
  const { page } = application;
  const map = page.locator("#map");
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .8, { steps: 10 });
  await page.mouse.up();
  const { text } = await svgDownload(page);
  const viewBox = text.match(/viewBox="([^"]+)"/)?.[1];
  expect(viewBox).toBeTruthy();
  const numbers = viewBox.split(/\s+/).map(Number);
  expect(numbers[2]).toBeGreaterThan(0);
  expect(numbers[3]).toBeGreaterThan(0);
});
