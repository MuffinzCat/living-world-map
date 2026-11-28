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
