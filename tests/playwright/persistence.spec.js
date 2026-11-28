import { test, expect } from "./fixtures.js";

test("save, reload and load preserve a settlement edit @smoke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  const textarea = page.locator("#world-data");
  const world = JSON.parse(await textarea.inputValue());
  world.settlements[0].name = "Browser Saved Haven";
  await textarea.fill(JSON.stringify(world, null, 2));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await page.getByRole("button", { name: "Save in browser" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Load saved world" }).click();
  await expect(page.locator(".settlement").filter({ hasText: "Browser Saved Haven" })).toBeVisible();
});

test("unsupported format version is rejected clearly", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  const textarea = page.locator("#world-data");
  const world = JSON.parse(await textarea.inputValue());
  world.formatVersion = 999;
  await textarea.fill(JSON.stringify(world));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator("#status")).toContainText("Unsupported world format version");
  await expect(page.locator(".settlement")).toHaveCount(4);
});

test("legacy JSON is migrated through the visible application path", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  await page.locator("#world-data").fill(JSON.stringify({
    canvas: { width: 600, height: 400 },
    settlements: [{ id: "legacy", name: "Legacy Town", type: "town", x: 100, y: 100 }],
  }));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator(".settlement")).toHaveCount(1);
  await expect(page.locator(".settlement")).toContainText("Legacy Town");
});
