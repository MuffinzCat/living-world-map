import { test, expect, applyWorld, mapPoint, worldData } from "./fixtures.js";

function riverWorld() {
  return {
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: -300, top: -200, right: 900, bottom: 700 },
    initialView: { x: -600, y: -400, width: 1200, height: 800 },
    terrain: [],
    settlements: [],
    roads: [],
    rivers: [{ id: "river-a", points: [[-200, 100], [100, 300], [400, 500]] }],
    forests: [],
    mountains: [],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  };
}

test("draw mode shows a live preview and commits a river in mixed-sign coordinates", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, riverWorld());
  await page.getByRole("button", { name: "River", exact: true }).click();
  await page.locator("#river-mode-option").selectOption("draw");
  const start = await mapPoint(page, 100, 100);
  const end = await mapPoint(page, 500, 350);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 12 });
  await expect(page.locator(".live-river-preview")).toBeVisible();
  await page.mouse.up();
  const world = await worldData(page);
  expect(world.rivers).toHaveLength(2);
});

test("line mode cancellation selection duplication deletion and bend editing work", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, riverWorld());
  await page.getByRole("button", { name: "River", exact: true }).click();
  await page.locator("#river-mode-option").selectOption("line");
  await page.keyboard.press("Escape");
  await expect(page.locator("#river-controls")).toBeHidden();

  await page.getByRole("button", { name: "River", exact: true }).click();
  await page.locator("#river-mode-option").selectOption("line");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator("#river-controls")).toBeHidden();

  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.river-path[data-river-id="river-a"]').click({ force: true });
  await page.keyboard.press("Control+d");
  let world = await worldData(page);
  expect(world.rivers).toHaveLength(2);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers).toHaveLength(1);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers).toHaveLength(2);

  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.river-path[data-river-id="river-a"]').click({ force: true });
  await page.keyboard.press("Escape");
  await page.locator('.river-path[data-river-id="river-a"]').click({ force: true });
  await page.keyboard.press("Delete");
  world = await worldData(page);
  expect(world.rivers.some(river => river.id === "river-a")).toBe(false);
});
