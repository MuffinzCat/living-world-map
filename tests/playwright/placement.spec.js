import { test, expect, mapPoint, worldData } from "./fixtures.js";

test("settlement placement supports name, type and cancellation", async ({ application }) => {
  const { page } = application;
  const before = await worldData(page);
  await page.getByRole("button", { name: "Add settlement" }).click();
  await page.locator("#settlement-name").fill("Northwatch");
  await page.locator("#settlement-type").selectOption("city");
  await expect(page.locator("#placement-status")).toContainText("Northwatch");
  const point = await mapPoint(page, 100, 130);
  await page.mouse.click(point.x, point.y);
  const world = await worldData(page);
  expect(world.settlements).toContainEqual(expect.objectContaining({ name: "Northwatch", type: "city", x: 100, y: 130 }));
  await page.getByRole("button", { name: "Undo last edit" }).click();
  expect(await worldData(page)).toEqual(before);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  const redone = await worldData(page);
  expect(redone.settlements).toContainEqual(expect.objectContaining({ name: "Northwatch", type: "city", x: 100, y: 130 }));
});

test("blank settlement name is rejected while default name generates a stable settlement", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Add settlement" }).click();
  await page.locator("#settlement-name").fill("");
  await expect(page.locator("#placement-status")).toContainText("Enter a settlement name");

  await page.locator("#settlement-name").fill("New settlement");
  await page.locator("#settlement-type").selectOption("village");
  const point = await mapPoint(page, 180, 160);
  await page.mouse.click(point.x, point.y);
  const world = await worldData(page);
  const placed = world.settlements.find(item => item.name === "New settlement");
  expect(placed).toBeTruthy();
  expect(placed.id).toMatch(/^[a-z0-9-]+$/);
  expect(placed.type).toBe("village");
  expect([placed.x, placed.y]).toEqual([180, 160]);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  const undone = await worldData(page);
  expect(undone.settlements).not.toContainEqual(expect.objectContaining({ name: "New settlement" }));
  await page.getByRole("button", { name: "Redo last edit" }).click();
});

test("visible and Escape settlement cancellation add no settlement", async ({ application }) => {
  const { page } = application;
  const before = await worldData(page);
  await page.getByRole("button", { name: "Add settlement" }).click();
  await page.getByRole("button", { name: "Cancel placement" }).click();
  await expect(page.locator("#placement-controls")).toBeHidden();
  expect(await worldData(page)).toEqual(before);

  await page.getByRole("button", { name: "Add settlement" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#placement-controls")).toBeHidden();
  expect(await worldData(page)).toEqual(before);
});

test("mountain placement and visible cancel work", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Add mountain" }).click();
  await expect(page.locator("#placement-status")).toContainText("Place mountain");
  const before = await worldData(page);
  const point = await mapPoint(page, 220, 180);
  await page.mouse.click(point.x, point.y);
  const placed = await worldData(page);
  expect(placed.mountains).toHaveLength(before.mountains.length + 1);
  expect(placed.mountains.at(-1)).toMatchObject({ x: 220, y: 180 });
  await page.getByRole("button", { name: "Undo last edit" }).click();
  expect(await worldData(page)).toEqual(before);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  expect(await worldData(page)).toEqual(placed);
});
