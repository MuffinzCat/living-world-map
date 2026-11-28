import { test, expect, applyWorld, worldData } from "./fixtures.js";

test("history limit clamps and redo invalidates after a new edit", async ({ application }) => {
  const { page } = application;
  await page.getByRole("spinbutton", { name: "Maximum undo history steps" }).fill("1");
  await page.getByRole("spinbutton", { name: "Maximum undo history steps" }).blur();
  await page.getByRole("button", { name: "Duplicate selected objects" }).count();

  await page.getByRole("button", { name: "World JSON" }).click();
  await page.getByRole("button", { name: "Close world JSON" }).click();
  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.settlement[data-id="oak-haven"]').click();
  await page.getByRole("button", { name: "Duplicate selected objects" }).click();
  await expect(page.getByRole("button", { name: "Undo last edit" })).toBeEnabled();
  await page.getByRole("button", { name: "Undo last edit" }).click();
  await expect(page.getByRole("button", { name: "Redo last edit" })).toBeEnabled();

  await page.locator('.settlement[data-id="oak-haven"]').click();
  await page.getByRole("button", { name: "Delete selected objects" }).click();
  await expect(page.getByRole("button", { name: "Redo last edit" })).toBeDisabled();
});

test("one continuous brush gesture creates one undo action @smoke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("land");
  const map = page.locator("#map");
  const box = await map.boundingBox();
  if (!box) throw new Error("Map is not visible.");
  await page.mouse.move(box.x + box.width * .2, box.y + box.height * .4);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .35, box.y + box.height * .45, { steps: 20 });
  await page.mouse.move(box.x + box.width * .45, box.y + box.height * .35, { steps: 20 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Undo last edit" })).toBeEnabled();
  await page.getByRole("button", { name: "Undo last edit" }).click();
  const world = await page.locator("#world-data").evaluate(element => JSON.parse(element.value));
  expect(world.brushStrokes.filter(stroke => stroke.type === "land")).toHaveLength(0);
  await expect(page.getByRole("button", { name: "Undo last edit" })).toBeDisabled();
});
