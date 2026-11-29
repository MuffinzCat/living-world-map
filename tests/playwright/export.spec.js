import { test, expect, svgDownload, parseSvgViewBox, parseSvgBackground } from "./fixtures.js";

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

test("view-only travel leaves exact SVG authored bounds unchanged", async ({ application }) => {
  const { page } = application;
  const worldBefore = await page.locator("#world-data").evaluate(element => element.value);
  const beforeSvg = await svgDownload(page);
  const beforeViewBox = parseSvgViewBox(beforeSvg.text);
  const beforeBackground = parseSvgBackground(beforeSvg.text);
  const map = page.locator("#map");
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .8, { steps: 10 });
  await page.mouse.up();
  const afterSvg = await svgDownload(page);
  expect(parseSvgViewBox(afterSvg.text)).toEqual(beforeViewBox);
  expect(parseSvgBackground(afterSvg.text)).toEqual(beforeBackground);
  await expect(page.locator("#world-data")).toHaveValue(worldBefore);
});
