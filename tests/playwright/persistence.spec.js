import { test, expect, worldData } from "./fixtures.js";

test("save, reload and load preserve a settlement edit @smoke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  const textarea = page.locator("#world-data");
  const world = JSON.parse(await textarea.inputValue());
  world.settlements[0].name = "Browser Saved Haven";
  await textarea.fill(JSON.stringify(world, null, 2));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await page.getByRole("button", { name: "Save in browser" }).click();
  await page.reload();
  const beforeLoad = await page.locator("#world-data").evaluate(element => JSON.parse(element.value));
  await page.getByRole("button", { name: "Load saved world" }).click();
  await expect(page.locator(".settlement").filter({ hasText: "Browser Saved Haven" })).toBeVisible();
  const loaded = await page.locator("#world-data").evaluate(element => JSON.parse(element.value));
  await page.getByRole("button", { name: "Undo last edit" }).click();
  expect(await page.locator("#world-data").evaluate(element => JSON.parse(element.value))).toEqual(beforeLoad);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  expect(await page.locator("#world-data").evaluate(element => JSON.parse(element.value))).toEqual(loaded);
});

test("unsupported format version is rejected clearly", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  const textarea = page.locator("#world-data");
  const world = JSON.parse(await textarea.inputValue());
  world.formatVersion = 999;
  await textarea.fill(JSON.stringify(world));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator("#status")).toContainText("Unsupported world format version");
  await expect(page.locator(".settlement")).toHaveCount(4);
});

test("legacy JSON is migrated through the visible application path", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  await page.locator("#world-data").fill(JSON.stringify({
    canvas: { width: 600, height: 400 },
    settlements: [{ id: "legacy", name: "Legacy Town", type: "town", x: 100, y: 100 }],
  }));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator(".settlement")).toHaveCount(1);
  await expect(page.locator(".settlement")).toContainText("Legacy Town");
});

test("world JSON closes and valid canonical JSON reapplies after export @smoke", async ({ application }) => {
  const { page } = application;
  await page.getByRole("button", { name: "World JSON" }).click();
  await expect(page.getByRole("dialog", { name: "World data" })).toBeVisible();
  await page.getByRole("button", { name: "Close world JSON" }).click();
  await expect(page.getByRole("dialog", { name: "World data" })).not.toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("world.json");
  const stream = await download.createReadStream();
  let text = "";
  for await (const chunk of stream) text += chunk.toString();
  const exported = JSON.parse(text);
  await page.getByRole("button", { name: "World JSON" }).click();
  await page.locator("#world-data").fill(JSON.stringify(exported));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  await expect(page.locator(".settlement")).toHaveCount(exported.settlements.length);
});

test("valid JSON application undo and redo restores exact canonical states", async ({ application }) => {
  const { page } = application;
  const before = await worldData(page);
  await page.getByRole("button", { name: "World JSON" }).click();
  const edited = structuredClone(before);
  edited.notes = "Exact history JSON edit";
  await page.locator("#world-data").fill(JSON.stringify(edited, null, 2));
  await page.getByRole("button", { name: "Apply JSON" }).click();
  const applied = await worldData(page);
  expect(applied.notes).toBe("Exact history JSON edit");
  await page.getByRole("button", { name: "Undo last edit" }).click();
  expect(await worldData(page)).toEqual(before);
  await page.getByRole("button", { name: "Redo last edit" }).click();
  expect(await worldData(page)).toEqual(applied);
});
