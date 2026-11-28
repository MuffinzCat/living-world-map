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
