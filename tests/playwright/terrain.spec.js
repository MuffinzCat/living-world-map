import { test, expect, mapPoint, worldData } from "./fixtures.js";

test("brush size and painting commit a land stroke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-size").fill("60");
  await expect(page.locator("#brush-size-value")).toHaveText("60");
  const start = await mapPoint(page, 100, 300);
  const end = await mapPoint(page, 300, 300);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 12 });
  await page.mouse.up();
  const world = await worldData(page);
  const landStroke = world.brushStrokes.find(stroke => stroke.type === "land");
  expect(landStroke).toBeTruthy();
  expect(landStroke.size).toBe(60);
});

test("road creation and cancellation are available from the roads flyout", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Roads", exact: true }).click();
  await expect(page.locator("#roads-controls")).toBeVisible();
  await expect(page.locator("#create-road")).toBeEnabled();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator("#roads-controls")).toBeHidden();
});
