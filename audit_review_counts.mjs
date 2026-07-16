/**
 * Audit : compare le nombre d'avis Google Maps réel vs review_count en DB
 * pour tous les salons ZWINA DZ.
 * Lance avec : node audit_review_counts.mjs
 */
import { chromium } from 'playwright'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://bbuulfwximoqnxdpuxvs.supabase.co'
const SUPABASE_KEY = 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// Requêtes de recherche Google Maps pour chaque salon
const SEARCH_QUERIES = {
  'Maison de Joelle':           'Maison de Joelle coiffure Alger',
  'Emerya Sidi Yahia':          'Emerya Sidi Yahia salon Alger',
  'Glam Ladies':                'Glam Ladies salon beauté Alger',
  'ELAMIRA DANIA':               'ELAMIRA DANIA coiffure Alger',
  'salon katia':                'salon katia coiffure Alger',
  'The Hair Spot Beauty Salon': 'The Hair Spot Beauty Salon Alger',
  "Salon d'Art":                "Salon d'Art coiffure Alger",
  'Salon De Coiffure Zouina':   'Salon De Coiffure Zouina Alger',
  'Dentelle beauté':            'Dentelle beauté institut Alger',
  'Pristine beauty salon':      'Pristine beauty salon Said Hamdine Alger',
  'Institut de beauté syphax':  'Institut de beauté syphax Alger',
  'Salon De Coiffure El Ahlem': 'Salon De Coiffure El Ahlem Alger',
  'Queen Khadidja beauty':      'Salon de coiffure khadidja Alger',
}

async function getGoogleReviewCount(page, searchQuery) {
  try {
    await page.goto('https://www.google.com/maps', { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(1500)

    try {
      const acceptBtn = await page.locator('button:has-text("Tout accepter"), button:has-text("Accept all")').first()
      if (await acceptBtn.count() > 0) { await acceptBtn.click(); await page.waitForTimeout(1000) }
    } catch {}

    const searchBox = await page.locator('input#searchboxinput, input[name="q"], input[aria-label*="echerch"]').first()
    await searchBox.click()
    await searchBox.fill(searchQuery)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(3000)

    const firstResult = await page.locator('a[href*="/maps/place/"]').first()
    if (await firstResult.count() > 0) {
      await firstResult.click()
      await page.waitForTimeout(2500)
    }
    try { await page.waitForSelector('.F7nice', { timeout: 5000 }) } catch {}

    // Chercher le texte "(N avis)" dans le widget de note (classe F7nice) en priorité
    const text = await page.evaluate(() => {
      // 1. Widget de note principal (sous le titre du lieu)
      const f7 = document.querySelector('.F7nice')
      if (f7) {
        const m = f7.textContent.match(/\(([\d\s.,]+)\)/)
        if (m) return m[1].replace(/[^\d]/g, '')
        // aria-label form: "118 avis"
        const aria = f7.querySelector('[aria-label*="avis"]')
        if (aria) {
          const m2 = (aria.getAttribute('aria-label')||'').match(/([\d\s.,]+)\s*avis/i)
          if (m2) return m2[1].replace(/[^\d]/g, '')
        }
      }
      // 2. bouton aria-label exact "X avis"
      const candidates = Array.from(document.querySelectorAll('button[aria-label*="avis"], span[aria-label*="avis"]'))
      for (const el of candidates) {
        const label = el.getAttribute('aria-label') || ''
        const m = label.match(/^([\d\s.,]+)\s*avis/i)
        if (m) return m[1].replace(/[^\d]/g, '')
      }
      return null
    })

    const title = await page.title()
    return { count: text ? parseInt(text) : null, title }
  } catch (err) {
    return { count: null, title: `ERREUR: ${err.message.slice(0,80)}` }
  }
}

async function main() {
  const { data: salons } = await supabase.from('salons').select('id,name,review_count').order('name')

  const browser = await chromium.launch({
    headless: false,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    slowMo: 100,
    args: ['--lang=fr-FR,fr', '--disable-blink-features=AutomationControlled'],
  })
  const context = await browser.newContext({
    locale: 'fr-FR',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
  })
  const page = await context.newPage()

  console.log('Salon | App | Google | Ecart')
  console.log('-'.repeat(60))

  for (const salon of salons) {
    const query = SEARCH_QUERIES[salon.name]
    if (!query) { console.log(`${salon.name} | ${salon.review_count} | ? | (pas de query)`); continue }
    const { count, title } = await getGoogleReviewCount(page, query)
    const ecart = (count !== null) ? (count - salon.review_count) : '?'
    const flag = (typeof ecart === 'number' && ecart > 3) ? '  ⚠️ ECART' : ''
    console.log(`${salon.name} | ${salon.review_count} | ${count ?? 'N/A (' + title + ')'} | ${ecart}${flag}`)
  }

  await browser.close()
}

main().catch(console.error)
