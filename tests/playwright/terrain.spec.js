import { test, expect, applyWorld, mapPoint, worldData } from "./fixtures.js";

test("brush size and painting commit a land stroke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-size").fill("60");
  await expect(page.locator("#brush-size-value")).toHaveText("60");
  const start = await mapPoint(page, 100, 300);
  const end = await mapPoint(page, 300, 300);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 12 });
  await page.mouse.up();
  const world = await worldData(page);
  const landStroke = world.brushStrokes.find(stroke => stroke.type === "land");
  expect(landStroke).toBeTruthy();
  expect(landStroke.size).toBe(60);
});

test("road creation and cancellation are available from the roads flyout", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Roads", exact: true }).click();
  await expect(page.locator("#roads-controls")).toBeVisible();
  await expect(page.locator("#create-road")).toBeEnabled();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator("#roads-controls")).toBeHidden();
});

test("land water mountain-range and forest brushes commit the expected world collections", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  for (const [type, expectedCollection] of [
    ["land", "brushStrokes"],
    ["water", "brushStrokes"],
    ["mountainRange", "mountains"],
    ["forest", "forests"],
  ]) {
    await page.locator("#brush-type").selectOption(type);
    await page.locator("#brush-size").fill("48");
    const start = await mapPoint(page, type === "forest" ? 100 : 200, 250);
    const end = await mapPoint(page, type === "forest" ? 140 : 280, 300);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 8 });
    await page.mouse.up();
    const world = await worldData(page);
    expect(world[expectedCollection].length).toBeGreaterThan(0);
  }
});

test("single short curved crossed overlapping and larger strokes remain stable", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("land");
  await page.locator("#brush-size").fill("30");

  const single = await mapPoint(page, 100, 100);
  await page.mouse.click(single.x, single.y);

  const strokeStart = await mapPoint(page, 150, 180);
  const strokeEnd = await mapPoint(page, 190, 180);
  await page.mouse.move(strokeStart.x, strokeStart.y);
  await page.mouse.down();
  await page.mouse.move(strokeEnd.x, strokeEnd.y, { steps: 4 });
  await page.mouse.up();

  await page.mouse.move((await mapPoint(page, 220, 220)).x, (await mapPoint(page, 220, 220)).y);
  await page.mouse.down();
  for (const [x, y] of [[260, 250], [300, 220], [260, 190], [220, 220]]) {
    const point = await mapPoint(page, x, y);
    await page.mouse.move(point.x, point.y, { steps: 3 });
  }
  await page.mouse.up();

  await page.locator("#brush-size").fill("100");
  const largeStart = await mapPoint(page, 500, 500);
  const largeEnd = await mapPoint(page, 650, 550);
  await page.mouse.move(largeStart.x, largeStart.y);
  await page.mouse.down();
  await page.mouse.move(largeEnd.x, largeEnd.y, { steps: 12 });
  await page.mouse.up();

  const world = await worldData(page);
  expect(world.brushStrokes.length).toBeGreaterThanOrEqual(4);
});

test("generated mountain and forest symbols detach when duplicated and restore through undo", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("mountainRange");
  await page.locator("#brush-size").fill("50");
  const start = await mapPoint(page, 350, 350);
  const end = await mapPoint(page, 500, 380);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();

  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("forest");
  const forestStart = await mapPoint(page, 650, 300);
  const forestEnd = await mapPoint(page, 720, 330);
  await page.mouse.move(forestStart.x, forestStart.y);
  await page.mouse.down();
  await page.mouse.move(forestEnd.x, forestEnd.y, { steps: 8 });
  await page.mouse.up();

  const world = await worldData(page);
  expect(world.mountains.some(item => item.sourceId)).toBeTruthy();
  expect(world.forests.some(item => item.sourceId)).toBeTruthy();

  await page.getByRole("button", { name: "Select and move objects" }).click();
  const mountain = page.locator(".mountain-symbol[data-object-id]").first();
  await mountain.click();
  await page.getByRole("button", { name: "Duplicate selected objects" }).click();
  const duplicated = await worldData(page);
  expect(duplicated.mountains.filter(item => !item.sourceId).length).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  await expect(page.locator(".mountain-symbol[data-object-id]").first()).toBeVisible();

  await page.locator(".forest-object[data-object-id]").first().click();
  await page.getByRole("button", { name: "Delete selected objects" }).click();
  const deleted = await worldData(page);
  expect(deleted.forests.length).toBeLessThan(world.forests.length);
});

test("land replacement suppresses generated symbols and undo restores the generated layout", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("forest");
  await page.locator("#brush-size").fill("60");
  const forestStart = await mapPoint(page, 400, 400);
  const forestEnd = await mapPoint(page, 500, 400);
  await page.mouse.move(forestStart.x, forestStart.y);
  await page.mouse.down();
  await page.mouse.move(forestEnd.x, forestEnd.y, { steps: 8 });
  await page.mouse.up();
  const generated = await worldData(page);
  expect(generated.forests.some(item => item.sourceId)).toBeTruthy();

  await page.locator("#brush-type").selectOption("land");
  await page.locator("#brush-size").fill("120");
  const replacementStart = await mapPoint(page, 420, 400);
  const replacementEnd = await mapPoint(page, 480, 400);
  await page.mouse.move(replacementStart.x, replacementStart.y);
  await page.mouse.down();
  await page.mouse.move(replacementEnd.x, replacementEnd.y, { steps: 8 });
  await page.mouse.up();
  const replaced = await worldData(page);
  expect(replaced.forests.some(item => item.suppressed)).toBeTruthy();
  await page.getByRole("button", { name: "Undo last edit" }).click();
  const restored = await worldData(page);
  expect(restored.forests.some(item => item.sourceId && !item.suppressed)).toBeTruthy();
});

test("tree brush replaces mountains and mountain brush replaces trees", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-size").fill("80");

  await page.locator("#brush-type").selectOption("mountainRange");
  let start = await mapPoint(page, 400, 400);
  let end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();

  let world = await worldData(page);
  expect(world.mountains.some(mountain => mountain.sourceId && !mountain.suppressed)).toBeTruthy();

  await page.locator("#brush-type").selectOption("forest");
  start = await mapPoint(page, 400, 400);
  end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();

  world = await worldData(page);
  expect(world.mountains.some(mountain =>
    mountain.sourceId &&
    !mountain.suppressed &&
    mountain.x >= 360 &&
    mountain.x <= 540 &&
    mountain.y >= 360 &&
    mountain.y <= 440
  )).toBe(false);
  expect(world.forests.some(tree => tree.sourceId && !tree.suppressed)).toBeTruthy();

  await page.locator("#brush-type").selectOption("mountainRange");
  start = await mapPoint(page, 400, 400);
  end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();

  world = await worldData(page);
  expect(world.forests.some(tree =>
    tree.sourceId &&
    !tree.suppressed &&
    tree.x >= 360 &&
    tree.x <= 540 &&
    tree.y >= 360 &&
    tree.y <= 440
  )).toBe(false);
  expect(world.mountains.some(mountain => mountain.sourceId && !mountain.suppressed)).toBeTruthy();
});

test("brush pointer movement is preview-only and cancellation preserves exact world data", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, {
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: 0, top: 0, right: 1200, bottom: 800 },
    initialView: { x: 0, y: 0, width: 1200, height: 800 },
    terrain: [],
    settlements: [],
    roads: [],
    rivers: [],
    forests: [],
    mountains: [],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  });

  for (const type of ["mountainRange", "forest"]) {
    const original = await worldData(page);
    await page.getByRole("button", { name: "Brush", exact: true }).click();
    await page.locator("#brush-type").selectOption(type);
    await page.locator("#brush-size").fill("80");
    const start = await mapPoint(page, 400, 400);
    const end = await mapPoint(page, 500, 400);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 10 });
    expect(await worldData(page)).toEqual(original);
    await page.evaluate(() => {
      document.querySelector("#map").dispatchEvent(new PointerEvent("pointercancel", {
        bubbles: true,
        pointerId: 1,
      }));
    });
    await page.mouse.up();
    expect(await worldData(page)).toEqual(original);
  }
});

test("mountain to forest replacement has exact undo and redo results", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, {
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: 0, top: 0, right: 1200, bottom: 800 },
    initialView: { x: 0, y: 0, width: 1200, height: 800 },
    terrain: [],
    settlements: [],
    roads: [],
    rivers: [],
    forests: [],
    mountains: [],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  });

  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("mountainRange");
  await page.locator("#brush-size").fill("80");
  let start = await mapPoint(page, 400, 400);
  let end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();
  const original = await worldData(page);

  await page.locator("#brush-type").selectOption("forest");
  start = await mapPoint(page, 400, 400);
  end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();
  const replacement = await worldData(page);

  expect(replacement).not.toEqual(original);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  expect(await worldData(page)).toEqual(original);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  expect(await worldData(page)).toEqual(replacement);
});

test("forest to mountain replacement has exact undo and redo results", async ({ application }) => {
  const { page } = application;
  await applyWorld(page, {
    formatVersion: 2,
    canvas: { width: 1200, height: 800 },
    bounds: { left: 0, top: 0, right: 1200, bottom: 800 },
    initialView: { x: 0, y: 0, width: 1200, height: 800 },
    terrain: [],
    settlements: [],
    roads: [],
    rivers: [],
    forests: [],
    mountains: [],
    mountainRanges: [],
    brushStrokes: [],
    notes: "",
  });

  await page.getByRole("button", { name: "Brush", exact: true }).click();
  await page.locator("#brush-type").selectOption("forest");
  await page.locator("#brush-size").fill("80");
  let start = await mapPoint(page, 400, 400);
  let end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();
  const original = await worldData(page);

  await page.locator("#brush-type").selectOption("mountainRange");
  start = await mapPoint(page, 400, 400);
  end = await mapPoint(page, 500, 400);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();
  const replacement = await worldData(page);

  expect(replacement).not.toEqual(original);
  await page.getByRole("button", { name: "Undo last edit" }).click();
  expect(await worldData(page)).toEqual(original);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  expect(await worldData(page)).toEqual(replacement);
});
