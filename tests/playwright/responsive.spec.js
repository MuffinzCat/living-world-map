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

test("emulated touch drag changes the view without authoring data", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "CDP touch emulation is Chromium-specific");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const map = page.locator("#map");
  await expect(map).toBeVisible();
  const beforeView = await map.getAttribute("viewBox");
  const beforeWorld = await page.locator("#world-data").evaluate(element => element.value);
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width * .55, y: box.y + box.height * .55 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: box.x + box.width * .75, y: box.y + box.height * .75 }],
  });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(map).not.toHaveAttribute("viewBox", beforeView);
  await expect(page.locator("#world-data")).toHaveValue(beforeWorld);
});

test("phone landscape keeps the map and primary controls usable", async ({ application }) => {
  const { page } = application;
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator("#map")).toBeVisible();
  await expect(page.getByRole("button", { name: "Move map" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
