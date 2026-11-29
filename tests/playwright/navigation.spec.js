import { test, expect, mapPoint } from "./fixtures.js";

test("panning, zooming, reset and fit update the view without authoring data @smoke", async ({ application }) => {
  const { page } = application;
  const map = page.locator("#map");
  const initial = await map.getAttribute("viewBox");
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");

  await page.mouse.move(box.x + box.width * .7, box.y + box.height * .7);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .6, box.y + box.height * .6);
  await page.mouse.up();
  await expect(map).not.toHaveAttribute("viewBox", initial);

  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.getByRole("button", { name: "Reset view" }).click();
  await expect(map).toHaveAttribute("viewBox", initial);
  await page.getByRole("button", { name: "Fit authored map" }).click();
  await expect(map).not.toHaveAttribute("viewBox", initial);
});

test("middle-mouse pan is supported on desktop", async ({ application }) => {
  const { page } = application;
  const map = page.locator("#map");
  const initial = await map.getAttribute("viewBox");
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 40);
  await page.mouse.up({ button: "middle" });
  await expect(map).not.toHaveAttribute("viewBox", initial);
});

test("zoom out and pointer-centred wheel zoom preserve the map and add no world data @smoke", async ({ application }) => {
  const { page } = application;
  const worldBefore = await page.locator("#world-data").evaluate(element => element.value);
  const map = page.locator("#map");
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  const initial = await map.getAttribute("viewBox");
  await page.getByRole("button", { name: "Zoom out" }).click();
  await expect(map).not.toHaveAttribute("viewBox", initial);
  await page.mouse.move(box.x + box.width * .25, box.y + box.height * .25);
  await page.mouse.wheel(0, -300);
  await page.getByRole("button", { name: "Reset view" }).click();
  await expect(map).toHaveAttribute("viewBox", initial);
  await expect(page.locator("#world-data")).toHaveValue(worldBefore);
});

test("panning empty water changes view but not authored data or SVG bounds", async ({ application }) => {
  const { page } = application;
  const map = page.locator("#map");
  const worldBefore = await page.locator("#world-data").evaluate(element => JSON.parse(element.value));
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  await page.mouse.move(box.x + box.width * .55, box.y + box.height * .55);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .75, box.y + box.height * .75, { steps: 10 });
  await page.mouse.up();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  await downloadPromise;
  const worldAfter = await page.locator("#world-data").evaluate(element => JSON.parse(element.value));
  expect(worldAfter.bounds).toEqual(worldBefore.bounds);
});
