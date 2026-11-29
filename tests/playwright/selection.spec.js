import { test, expect, applyWorld, mapPoint, worldData } from "./fixtures.js";

function mixedWorld() {
  return {
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: -300, top: -200, right: 900, bottom: 700 },
    initialView: { x: -600, y: -400, width: 1200, height: 800 },
    terrain: [],
    settlements: [
      { id: "west", name: "West Town", type: "town", x: -200, y: 100 },
      { id: "east", name: "East City", type: "city", x: 600, y: 400 },
    ],
    roads: [],
    rivers: [],
    forests: [{ id: "forest-a", x: 300, y: 200 }],
    mountains: [{ id: "mountain-a", x: 450, y: 300 }],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  };
}

test("selection box selects settlements and mixed click selection supports move and clear", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, mixedWorld());
  await page.getByRole("button", { name: "Select and move objects" }).click();
  const start = await mapPoint(page, -250, -150);
  const end = await mapPoint(page, 650, 450);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator("#selection-description")).not.toHaveText("Select an object or drag a box");

  await page.locator('.settlement[data-id="west"]').click({ modifiers: ["Shift"] });
  await page.locator('.mountain-symbol[data-object-id="mountain-a"]').click({ modifiers: ["Shift"] });
  await expect(page.locator("#selection-description")).toContainText("selected");

  await page.keyboard.press("Escape");
  await expect(page.locator("#selection-description")).toHaveText("Select an object or drag a box");
  await expect(page.locator(".is-selected")).toHaveCount(0);
});

test("unsupported empty click clears selection and Escape deletion is available", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, mixedWorld());
  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.settlement[data-id="west"]').click();
  await expect(page.getByRole("button", { name: "Delete selected objects" })).toBeEnabled();
  const empty = await mapPoint(page, 700, -300);
  await page.mouse.click(empty.x, empty.y);
  await expect(page.locator("#selection-description")).toHaveText("Select an object or drag a box");
  await expect(page.getByRole("button", { name: "Delete selected objects" })).toBeDisabled();
});

test("moving a settlement across both coordinate axes is restored by undo", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Select and move objects" }).click();
  const before = await worldData(page);
  const settlement = before.settlements[0];
  await page.locator('.settlement[data-id="oak-haven"]').hover();
  await page.mouse.down();
  const to = await mapPoint(page, 520, 350);
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  const moved = await worldData(page);
  expect(moved.settlements[0].x).not.toBe(settlement.x);
  expect(moved.settlements[0].y).not.toBe(settlement.y);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  const restored = await worldData(page);
  expect(restored.settlements[0].x).toBe(settlement.x);
  expect(restored.settlements[0].y).toBe(settlement.y);
});
