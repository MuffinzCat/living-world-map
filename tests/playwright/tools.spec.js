import { test, expect } from "./fixtures.js";

test("tool flyouts expose only the active tool and Escape cancels placement", async ({ application }) => {
  const { page } = application;
  const brush = page.getByRole("button", { name: "Brush", exact: true });
  await brush.click();
  await expect(brush).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#brush-controls")).toBeVisible();
  await expect(page.locator("#placement-controls")).toBeHidden();

  await page.getByRole("button", { name: "Add settlement" }).click();
  await expect(page.locator("#placement-controls")).toBeVisible();
  await expect(page.locator("#brush-controls")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("#placement-controls")).toBeHidden();
  await expect(page.getByRole("button", { name: "Move map" })).toHaveAttribute("aria-pressed", "true");
});

test("theme toggles and persists across reload", async ({ application }) => {
  const { page } = application;
  const theme = page.getByRole("button", { name: "Use dark interface theme" });
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.getByRole("button", { name: "Use light interface theme" })).toHaveAttribute("aria-pressed", "true");
});

test("every editor tool has consistent pressed expanded and flyout state", async ({ application }) => {
  const { page } = application;
  const tools = [
    { name: "Move map", pressed: "true", flyout: null },
    { name: "Select and move objects", pressed: "true", flyout: "#selection-controls" },
    { name: "Add settlement", pressed: "true", flyout: "#placement-controls" },
    { name: "Add mountain", pressed: "true", flyout: "#placement-controls" },
    { name: "Roads", pressed: "true", flyout: "#roads-controls" },
    { name: "River", pressed: "true", flyout: "#river-controls" },
    { name: "Brush", pressed: "true", flyout: "#brush-controls" },
  ];

  for (const tool of tools) {
    const button = page.getByRole("button", { name: tool.name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", tool.pressed);
    if (tool.flyout) {
      await expect(page.locator(tool.flyout)).toBeVisible();
      await expect(button).toHaveAttribute("aria-expanded", "true");
    } else {
      await expect(page.locator("#tool-options-toolbar")).toBeHidden();
    }
  }

  await page.keyboard.press("Escape");
  await expect(page.locator("#brush-controls")).toBeHidden();
  await page.getByRole("button", { name: "Move map" }).click();
  await expect(page.locator("#tool-options-toolbar")).toBeHidden();
});
