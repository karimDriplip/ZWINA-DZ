import { chromium } from 'playwright'

async function main() {
  const browser = await chromium.launch({
    headless: false,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    slowMo: 150,
    args: ['--lang=fr-FR,fr', '--disable-blink-features=AutomationControlled'],
  })
  const context = await browser.newContext({
    locale: 'fr-FR',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
  })
  const page = await context.newPage()

  await page.goto('https://www.google.com/maps', { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForTimeout(1500)
  try {
    const acceptBtn = await page.locator('button:has-text("Tout accepter"), button:has-text("Accept all")').first()
    if (await acceptBtn.count() > 0) { await acceptBtn.click(); await page.waitForTimeout(1000) }
  } catch {}

  const searchBox = await page.locator('input#searchboxinput, input[name="q"], input[aria-label*="echerch"]').first()
  await searchBox.click()
  await searchBox.fill('Queen Khadidja Beauty Alger')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(3500)

  console.log('Title after search:', await page.title())
  console.log('URL:', page.url())

  const results = await page.locator('a[href*="/maps/place/"]').all()
  console.log('Number of place links:', results.length)
  for (const r of results.slice(0, 5)) {
    console.log(' -', await r.getAttribute('aria-label'), '|', (await r.getAttribute('href') || '').slice(0,80))
  }

  await page.screenshot({ path: 'debug_khadidja.png', fullPage: false })

  await browser.close()
}

main().catch(console.error)
