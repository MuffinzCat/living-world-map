import { test, expect, worldData, mapPoint } from "./fixtures.js";

test("road creation cancellation selection bend and deletion work through history", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Roads", exact: true }).click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator("#roads-controls")).toBeHidden();

  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.road-layer [data-road-id="road-4"]').click({ force: true });
  await page.keyboard.press("Delete");
  let world = await worldData(page);
  expect(world.roads).toHaveLength(3);

  await page.getByRole("button", { name: "Roads", exact: true }).click();
  await page.locator("#road-from").selectOption("oak-haven");
  await page.locator("#road-to").selectOption("sunspire");
  await page.getByRole("button", { name: "Create road" }).click();
  world = await worldData(page);
  expect(world.roads).toHaveLength(4);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.roads).toHaveLength(3);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world.roads).toHaveLength(4);

  await page.getByRole("button", { name: "Select and move objects" }).click();
  const road = page.locator('.road-layer [data-road-id="road-4"]');
  await road.click({ force: true });
  await road.click({ force: true });
  world = await worldData(page);
  expect(world.roads.find(item => item.id === "road-4").points.length).toBeGreaterThan(0);
});

test("road bend UI inserts selects moves and restores exact geometry", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.road-layer [data-road-id="road-4"]').click({ force: true });
  await expect(page.locator("#roads-controls")).toBeVisible();

  const bendPoint = await mapPoint(page, 440, 335);
  await page.mouse.click(bendPoint.x, bendPoint.y);
  let world = await worldData(page);
  const afterAdd = world.roads.find(road => road.id === "road-4").points;
  expect(afterAdd).toHaveLength(1);
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("road-selected", { detail: { id: "road-4" } })));
  await expect(page.locator("#roads-controls")).toBeVisible();
  await page.getByRole("button", { name: "Remove bend" }).click();
  world = await worldData(page);
  expect(world.roads.find(road => road.id === "road-4").points).toEqual([]);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.roads.find(road => road.id === "road-4").points).toEqual(afterAdd);
  await page.getByRole("button", { name: "Redo last edit" }).click();

  await page.mouse.click(bendPoint.x, bendPoint.y);
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("road-selected", { detail: { id: "road-4" } })));
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("road-selected", { detail: { id: "road-4" } })));
  await page.locator(".road-bend-handle").hover();
  await page.mouse.down();
  const moved = await mapPoint(page, 450, 340);
  await page.mouse.move(moved.x, moved.y, { steps: 8 });
  await page.mouse.up();
  world = await worldData(page);
  const afterMove = world.roads.find(road => road.id === "road-4").points;
  expect(afterMove).toHaveLength(1);
  expect(afterMove[0][0]).toBeCloseTo(450, 1);
  expect(afterMove[0][1]).toBeCloseTo(340, 1);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.roads.find(road => road.id === "road-4").points).toEqual(afterAdd);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world.roads.find(road => road.id === "road-4").points).toEqual(afterMove);
});
