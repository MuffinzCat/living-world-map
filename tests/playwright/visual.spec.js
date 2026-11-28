import { test, expect } from "./fixtures.js";

test("default desktop editor visual baseline", async ({ application, browserName }) => {
  test.skip(browserName !== "chromium", "Visual baselines are generated and compared only on Chromium.");
  const { page } = application;
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator("#map")).toBeVisible();
  await page.locator("#status").evaluate(element => element.textContent = "Stable status");
  await expect(page).toHaveScreenshot("default-desktop-editor.png", {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator("#status")],
  });
});

test("dark interface visual baseline", async ({ application, browserName }) => {
  test.skip(browserName !== "chromium", "Visual baselines are generated and compared only on Chromium.");
  const { page } = application;
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "Use dark interface theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator("#status").evaluate(element => element.textContent = "Stable status");
  await expect(page).toHaveScreenshot("dark-interface.png", {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator("#status")],
  });
});

test("narrow responsive visual baseline", async ({ application, browserName }) => {
  test.skip(browserName !== "chromium", "Visual baselines are generated and compared only on Chromium.");
  const { page } = application;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#status").evaluate(element => element.textContent = "Stable status");
  await expect(page).toHaveScreenshot("narrow-phone-layout.png", {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator("#status")],
  });
});

test("overlapping terrain depth visual baseline", async ({ application, browserName }) => {
  test.skip(browserName !== "chromium", "Visual baselines are generated and compared only on Chromium.");
  const { page } = application;
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "World JSON" }).click();
  await page.locator("#world-data").fill(JSON.stringify({
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: 0, top: 0, right: 1200, bottom: 800 },
    initialView: { x: 0, y: 0, width: 1200, height: 800 },
    terrain: [{ type: "land", points: [[0, 0], [1200, 0], [1200, 800], [0, 800]] }],
    settlements: [],
    roads: [],
    rivers: [],
    forests: [
      { id: "forest-low", x: 520, y: 440 },
      { id: "forest-high", x: 520, y: 380 },
    ],
    mountains: [
      { id: "mountain-low", x: 600, y: 440 },
      { id: "mountain-high", x: 600, y: 380 },
    ],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  }, null, 2));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await page.getByRole("button", { name: "Close world JSON" }).click();
  await page.locator("#status").evaluate(element => element.textContent = "Stable status");
  await expect(page).toHaveScreenshot("overlapping-terrain-depth.png", {
    animations: "disabled",
    caret: "hide",
    mask: [page.locator("#status")],
  });
});
