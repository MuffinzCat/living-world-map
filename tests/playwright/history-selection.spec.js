import { test, expect, worldData } from "./fixtures.js";

test("selection, duplicate and delete restore through undo and redo @smoke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.settlement[data-id="oak-haven"]').click();
  await expect(page.getByRole("button", { name: "Duplicate selected objects" })).toBeEnabled();
  await page.getByRole("button", { name: "Duplicate selected objects" }).click();
  let world = await worldData(page);
  expect(world.settlements).toHaveLength(5);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.settlements).toHaveLength(4);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world.settlements).toHaveLength(5);

  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Select and move objects" }).click();
  const newOak = world.settlements.at(-1);
  await page.locator(`.settlement[data-id="${newOak.id}"]`).click();
  await page.getByRole("button", { name: "Delete selected objects" }).click();
  world = await worldData(page);
  expect(world.settlements).toHaveLength(4);
});

test("view and selection-only actions do not add history", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Reset view" }).click();
  await page.getByRole("button", { name: "Select and move objects" }).click();
  await expect(page.getByRole("button", { name: "Undo last edit" })).toBeDisabled();
});
