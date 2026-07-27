import { test, expect } from "@playwright/test"

test.describe("Communication Module E2E", () => {
  test("should redirect to login when accessing communication without auth", async ({ page }) => {
    await page.goto("/crm/communication")
    await expect(page).toHaveURL(/\/login/)
  })

  test("should display queues after login", async ({ page }) => {
    await page.goto("/login")
    await page.getByLabel("Email").fill("admin@klaws.com.br")
    await page.getByLabel("Password").fill("admin123")
    await page.getByRole("button", { name: "Sign In" }).click()
    await page.waitForURL(/\/crm/)

    await page.goto("/crm/communication")
    await expect(page.getByRole("heading", { name: "Filas" })).toBeVisible()
  })

  test("should show conversation list when queue is selected", async ({ page }) => {
    await page.goto("/login")
    await page.getByLabel("Email").fill("admin@klaws.com.br")
    await page.getByLabel("Password").fill("admin123")
    await page.getByRole("button", { name: "Sign In" }).click()
    await page.waitForURL(/\/crm/)

    await page.goto("/crm/communication")
    await page.getByRole("button", { name: /Vendas/i }).first().click()
    await expect(page.getByRole("heading", { name: "Conversas" })).toBeVisible()
  })
})
