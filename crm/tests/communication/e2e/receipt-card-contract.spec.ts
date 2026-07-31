import { test, expect } from "@playwright/test"

test.describe("ReceiptCard contract", () => {
  test("renders usuario and cargo from files[] on receipt card", async ({ page }) => {
    await page.goto("/login")
    await page.getByLabel("Email").fill("uat-admin@klaws.com.br")
    await page.getByLabel("Senha").fill("UatKl@ws2026")
    await page.getByRole("button", { name: "Entrar" }).click()
    await page.waitForURL(/\/crm/)

    await page.goto("/crm/chat")

    await page.locator('input[type="file"]').setInputFiles("C:\\KLAWS\\tests\\comprovantes\\comprovante_pix.jpg")
    await expect(page.getByText(/comprovante_pix\.jpg/)).toBeVisible()

    await page.locator('button[type="submit"]').click()

    await expect(page.getByText(/Atendente:/).last()).toBeVisible({ timeout: 90000 })
    await expect(page.getByText(/Cargo:/).last()).toBeVisible({ timeout: 30000 })
  })
})
