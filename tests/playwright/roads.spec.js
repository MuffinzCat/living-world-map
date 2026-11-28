import { test, expect, worldData } from "./fixtures.js";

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
