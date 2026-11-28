import { test, expect } from "./fixtures.js";

test("sample world loads with visible map and controls @smoke", async ({ application }) => {
  const { page } = application;
  throw new Error("intentional artifact verification");
  await expect(page.locator(".settlement")).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Move map" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "World JSON" })).toBeVisible();
});

test("malformed JSON is rejected without replacing the current world", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  await page.locator("#world-data").fill("{not-json");
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator("#status")).toContainText("Could not apply JSON");
  await expect(page.locator(".settlement")).toHaveCount(4);
});
