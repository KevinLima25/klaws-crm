import { test, expect, type Page } from "@playwright/test"

const OCR_TOAST_KEYS = [
  "Comprovante recebido",
  "Analisando comprovante...",
  "Comprovante processado com sucesso",
  "Conferência manual necessária",
  "Falha ao processar o comprovante",
]

test.describe.configure({ mode: "serial", retries: 2, timeout: 120000 })

test.describe("OCR toasts only on file upload", () => {
  let sharedPage: Page

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext()
    sharedPage = await context.newPage()
    await sharedPage.goto("/login")
    await expect(sharedPage.getByRole("button", { name: "Entrar" })).toBeVisible()
    await sharedPage.getByLabel("Email").fill("uat-admin@klaws.com.br")
    await sharedPage.getByLabel("Senha").fill("UatKl@ws2026")

    for (let attempt = 0; attempt < 3; attempt++) {
      await sharedPage.getByRole("button", { name: "Entrar" }).click()
      try {
        await sharedPage.waitForURL(/\/crm/, { timeout: 20000 })
        break
      } catch {
        if (attempt === 2) throw new Error("login failed after 3 attempts")
        await sharedPage.waitForTimeout(3000)
        await sharedPage.goto("/login")
      }
    }
    await sharedPage.goto("/crm/chat")
    await expect(sharedPage.getByPlaceholder("Digite sua mensagem...")).toBeVisible()
  })

  async function startToastCapture(page: Page) {
    await page.evaluate((keys) => {
      const w = window as unknown as {
        __ocrToasts: string[]
        __ocrObs?: MutationObserver
        __ocrTimer?: ReturnType<typeof setInterval>
      }
      w.__ocrToasts = []
      const seen = new Set<string>()
      const pick = () => {
        const texts = Array.from(document.querySelectorAll('[data-radix-collection-item]'))
          .map((el) => el.textContent ?? "")
        for (const key of keys) {
          if (!seen.has(key) && texts.some((t) => t.includes(key))) {
            seen.add(key)
            w.__ocrToasts.push(key)
          }
        }
      }
      pick()
      const obs = new MutationObserver(pick)
      obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true })
      w.__ocrObs = obs
      w.__ocrTimer = setInterval(pick, 100)
    }, OCR_TOAST_KEYS)
  }

  async function stopToastCapture(page: Page): Promise<string[]> {
    return page.evaluate(() => {
      const w = window as unknown as {
        __ocrToasts: string[]
        __ocrObs?: MutationObserver
        __ocrTimer?: ReturnType<typeof setInterval>
      }
      w.__ocrObs?.disconnect()
      if (w.__ocrTimer) clearInterval(w.__ocrTimer)
      return w.__ocrToasts ?? []
    })
  }

  async function sendText(page: Page, text: string) {
    await startToastCapture(page)
    await page.getByPlaceholder("Digite sua mensagem...").fill(text)
    await page.locator('button[type="submit"]').click()
    await expect(page.getByText(text, { exact: true }).last()).toBeVisible()
    await page.waitForTimeout(8000)
    const toasts = await stopToastCapture(page)
    expect(toasts).toEqual([])
  }

  test("short text 'oi' → zero OCR toast", async () => {
    await sendText(sharedPage, "oi")
  })

  test("long text → zero OCR toast", async () => {
    await sendText(sharedPage, "Quais são os horários de atendimento do setor de cancelamento e qual o prazo para processar uma solicitação de cancelamento de cartão?")
  })

  async function assertUpload(page: Page, filePath: string, fileName: string) {
    await startToastCapture(page)
    await page.locator('input[type="file"]').setInputFiles(filePath)
    await expect(page.getByText(new RegExp(fileName.replace(".", "\\."))).last()).toBeVisible()
    await page.locator('button[type="submit"]').click()

    const toastSeen = await page
      .waitForFunction(
        (keys) => {
          const texts = Array.from(document.querySelectorAll('[data-radix-collection-item]'))
            .map((el) => el.textContent ?? "")
          return keys.some((k) => texts.some((t) => t.includes(k)))
        },
        OCR_TOAST_KEYS,
        { timeout: 60000 },
      )
      .then(() => true)
      .catch(() => false)

    await expect(page.getByText(/COMPROVANTE PROCESSADO COM SUCESSO/i).last()).toBeVisible({ timeout: 90000 })
    await expect(page.getByText(/Atendente:/).last()).toBeVisible({ timeout: 30000 })
    await expect(page.getByText(/Cargo:/).last()).toBeVisible({ timeout: 30000 })

    const toasts = await stopToastCapture(page)
    const hasReceivedOrAnalyzing = toasts.some((t) => t.includes("Comprovante recebido") || t.includes("Analisando"))
    expect(hasReceivedOrAnalyzing, `toasts seen: ${toasts.join(" | ")}`).toBe(true)
    expect(toastSeen, "live DOM toast was never observed").toBe(true)
  }

  test("JPG upload → OCR toasts + OCR card", async () => {
    await assertUpload(sharedPage, "C:\\KLAWS\\tests\\comprovantes\\comprovante_pix.jpg", "comprovante_pix.jpg")
  })

  test("PDF upload → same behavior as JPG", async () => {
    await assertUpload(sharedPage, "C:\\KLAWS\\tests\\comprovantes\\boleto.pdf", "boleto.pdf")
  })
})
