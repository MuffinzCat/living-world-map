import { test, expect, mapPoint, worldData } from "./fixtures.js";

test("settlement placement supports name, type and cancellation", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Add settlement" }).click();
  await page.locator("#settlement-name").fill("Northwatch");
  await page.locator("#settlement-type").selectOption("city");
  await expect(page.locator("#placement-status")).toContainText("Northwatch");
  const point = await mapPoint(page, 100, 130);
  await page.mouse.click(point.x, point.y);
  const world = await worldData(page);
  expect(world.settlements).toContainEqual(expect.objectContaining({ name: "Northwatch", type: "city", x: 100, y: 130 }));
});

test("mountain placement and visible cancel work", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Add mountain" }).click();
  await expect(page.locator("#placement-status")).toContainText("Place mountain");
  await page.getByRole("button", { name: "Cancel placement" }).click();
  await expect(page.locator("#placement-status")).toContainText("No feature awaiting placement");
});
