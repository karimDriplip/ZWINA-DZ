/**
 * Debug — capture ce que voit Playwright sur Google Maps
 */
import { chromium } from 'playwright'

const browser = await chromium.launch({
  headless: false,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  slowMo: 200,
})
const context = await browser.newContext({
  locale: 'fr-FR',
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  viewport: { width: 1280, height: 900 },
})
const page = await context.newPage()

const url = 'https://www.google.com/maps/place/Emerya+Sidi+Yahia/@36.7403452,3.0397679,17z/data=!3m6!1s0x128fada07268d10b:0x917a01cafce8701d'
console.log('Navigation vers:', url)
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(4000)

const title = await page.title()
const currentUrl = page.url()
console.log('Titre:', title)
console.log('URL actuelle:', currentUrl)

// Screenshot
await page.screenshot({ path: 'debug_maps.png', fullPage: false })
console.log('📸 Screenshot sauvegardé: debug_maps.png')

// Chercher tous les boutons visibles
const buttons = await page.locator('button').all()
console.log(`\n${buttons.length} boutons trouvés:`)
for (const btn of buttons.slice(0, 15)) {
  const text = (await btn.textContent().catch(() => '')).trim().slice(0, 60)
  const label = await btn.getAttribute('aria-label').catch(() => '')
  if (text || label) console.log(`  → "${text}" | aria-label: "${label}"`)
}

// Chercher des éléments avec "avis" ou "review"
const reviewHints = await page.locator('[aria-label*="vis"], [aria-label*="eview"], [data-review-id]').all()
console.log(`\n${reviewHints.length} éléments liés aux avis`)

await page.waitForTimeout(2000)
await browser.close()
console.log('\nFin du debug.')
