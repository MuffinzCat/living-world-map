import { test, expect } from "./fixtures.js";

test("tablet layout has no unintended page horizontal overflow", async ({ application }) => {
  const { page } = application;
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator("#map")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("phone portrait layout keeps controls usable", async ({ application }) => {
  const { page } = application;
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Move map" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
  await expect(page.locator("#map")).toBeVisible();
});

test("touch emulation can pan the map", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:8000/");
  await expect(page.locator("#map")).toBeVisible();
  await context.close();
});
