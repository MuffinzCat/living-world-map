import { test, expect } from "./fixtures.js";

test("cross-browser startup navigation editing persistence and export smoke @smoke", async ({ application }) => {
  const { page } = application;
  await expect(page.getByRole("img", { name: "Fantasy world map" })).toBeVisible();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.getByRole("button", { name: "Reset view" }).click();

  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.settlement[data-id="oak-haven"]').click();
  await expect(page.getByRole("button", { name: "Duplicate selected objects" })).toBeEnabled();

  await page.getByRole("button", { name: "Save in browser" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Load saved world" }).click();
  await expect(page.locator(".settlement")).toHaveCount(4);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("world.svg");
});
