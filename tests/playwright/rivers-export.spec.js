import { test, expect, mapPoint, worldData } from "./fixtures.js";

test("line river preview commits a river and undo restores it", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "River", exact: true }).click();
  await page.locator("#river-mode-option").selectOption("line");
  const first = await mapPoint(page, 100, 300);
  const second = await mapPoint(page, 300, 300);
  await page.mouse.click(first.x, first.y);
  await page.mouse.click(second.x, second.y);
  let world = await worldData(page);
  expect(world.rivers).toHaveLength(2);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers).toHaveLength(1);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers).toHaveLength(2);
});

test("SVG export downloads an inspectable file without editor-only controls", async ({ application }) => {
  const { page } = application;
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("world.svg");
  const stream = await download.createReadStream();
  let svg = "";
  for await (const chunk of stream) svg += chunk.toString();
  expect(svg).toMatch(/<(?:a0:)?svg\b/);
  expect(svg).toContain("Oak Haven");
  expect(svg).not.toContain("live-brush-layer");
  expect(svg).not.toContain("selection-box");
  expect(svg).not.toContain("road-bend-handle");
});
