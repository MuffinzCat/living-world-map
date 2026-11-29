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

test("river bend UI adds selects moves removes and restores exact geometry", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Select and move objects" }).click();
  const riverPoint = await mapPoint(page, 570, 300);
  await page.mouse.click(riverPoint.x, riverPoint.y);
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("river-selected", { detail: { id: "river-1" } })));
  await expect(page.locator("#river-controls")).toBeVisible();

  await page.getByRole("button", { name: "Add bend" }).click();
  let world = await worldData(page);
  const added = world.rivers.find(river => river.id === "river-1").points;
  expect(added).toHaveLength(7);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers.find(river => river.id === "river-1").points).toHaveLength(6);
  await page.getByRole("button", { name: "Redo last edit" }).click();

  await page.locator(".river-bend-handle").nth(3).hover();
  await page.mouse.down();
  const moved = await mapPoint(page, -100, 200);
  await page.mouse.move(moved.x, moved.y, { steps: 8 });
  await page.mouse.up();
  world = await worldData(page);
  const movedPath = world.rivers.find(river => river.id === "river-1").points;
  expect(movedPath[3]).toEqual([-100, 200]);

  await page.evaluate(() => document.dispatchEvent(new CustomEvent("river-selected", { detail: { id: "river-1" } })));
  await expect(page.locator("#river-controls")).toBeVisible();
  await page.locator(".river-bend-handle").nth(3).hover();
  await page.mouse.down();
  await page.mouse.up();
  await page.getByRole("button", { name: "Remove bend" }).click();
  world = await worldData(page);
  const removed = world.rivers.find(river => river.id === "river-1").points;
  expect(removed).toHaveLength(6);

  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers.find(river => river.id === "river-1").points).toEqual(movedPath);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers.find(river => river.id === "river-1").points).toEqual(removed);
});

test("two-point rivers disable bend removal while longer rivers remove exactly one bend", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, {
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: -300, top: -200, right: 900, bottom: 700 },
    initialView: { x: -600, y: -400, width: 1200, height: 800 },
    terrain: [],
    settlements: [],
    roads: [],
    rivers: [
      { id: "short-river", points: [[-200, 100], [200, 300]] },
      { id: "long-river", points: [[-200, -100], [0, 100], [200, 300], [400, 500]] },
    ],
    forests: [],
    mountains: [],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  });

  await page.getByRole("button", { name: "Select and move objects" }).click();
  await page.locator('.river-path[data-river-id="short-river"]').click({ force: true });
  await expect(page.locator("#remove-river-point")).toBeDisabled();
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("river-selected", { detail: { id: "short-river" } })));
  await page.locator(".river-bend-handle").nth(1).hover();
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator("#remove-river-point")).toBeDisabled();
  const shortBefore = await worldData(page);
  expect(shortBefore.rivers.find(river => river.id === "short-river").points).toEqual([[-200, 100], [200, 300]]);

  await page.locator('.river-path[data-river-id="long-river"]').click({ force: true });
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("river-selected", { detail: { id: "long-river" } })));
  await page.locator(".river-bend-handle").nth(1).hover();
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.locator("#remove-river-point")).toBeEnabled();
  await page.getByRole("button", { name: "Remove bend" }).click();

  let world = await worldData(page);
  expect(world.rivers.find(river => river.id === "long-river").points).toEqual([
    [-200, -100],
    [200, 300],
    [400, 500],
  ]);
  const removed = structuredClone(world);

  await page.getByRole("button", { name: "Undo last edit" }).click();
  world = await worldData(page);
  expect(world.rivers.find(river => river.id === "long-river").points).toEqual([
    [-200, -100],
    [0, 100],
    [200, 300],
    [400, 500],
  ]);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  world = await worldData(page);
  expect(world).toEqual(removed);
});
