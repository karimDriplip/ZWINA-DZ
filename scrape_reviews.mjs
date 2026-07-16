/**
 * Scraper d'avis Google Maps — ZWINA DZ
 * Utilise Playwright (Chromium headless)
 * Lance avec : node scrape_reviews.mjs
 */
import { chromium } from 'playwright'
import { createClient } from '@supabase/supabase-js'
import { writeFileSync } from 'fs'

const SUPABASE_URL = 'https://bbuulfwximoqnxdpuxvs.supabase.co'
const SUPABASE_KEY = 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

const MIN_STARS = 3
const MAX_REVIEWS_PER_SALON = 20
const SCROLL_ROUNDS = 6  // nombre de scrolls dans le panel avis

// Queries de recherche Google Maps (nom + ville)
const SALON_URLS = [
  { name: 'Maison de Joelle',           url: 'Maison de Joelle coiffure Alger' },
  { name: 'Emerya Sidi Yahia',          url: 'Emerya Sidi Yahia salon Alger' },
  { name: 'Glam Ladies',                url: 'Glam Ladies salon beauté Alger' },
  { name: 'ELAMIRA DANIA',              url: 'ELAMIRA DANIA coiffure Alger' },
  { name: 'salon katia',                url: 'salon katia coiffure Alger' },
  { name: 'The Hair Spot Beauty Salon', url: 'The Hair Spot Beauty Salon Alger' },
  { name: "Salon d'Art",                url: "Salon d'Art coiffure Alger" },
  { name: 'Salon De Coiffure Zouina',   url: 'Salon De Coiffure Zouina Alger' },
  { name: 'Dentelle beauté',            url: 'Dentelle beauté salon Alger' },
  { name: 'Pristine beauty salon',      url: 'Pristine beauty salon Said Hamdine Alger' },
  { name: 'Institut de beauté syphax',  url: 'Institut de beauté syphax Alger' },
  { name: 'Salon De Coiffure El Ahlem', url: 'Salon De Coiffure El Ahlem Alger' },
]

const NEGATIVE_KEYWORDS = [
  'déconseille','deconseille','à fuir','a fuir','honteux','scandale',
  'catastrophe','terrible','horrible','arnaque','escroquerie',
  'plus jamais','jamais plus','très mauvais','nul','nulle','dégoût',
]

function isNegative(text) {
  const lc = (text || '').toLowerCase()
  return NEGATIVE_KEYWORDS.some(kw => lc.includes(kw))
}

async function scrapeReviews(page, salonName, searchQuery) {
  console.log(`\n🔍 ${salonName}`)
  const reviews = []

  try {
    // Naviguer vers Google Maps et taper le nom dans la recherche
    await page.goto('https://www.google.com/maps', { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(2000)

    // Accepter cookies si présent
    try {
      const acceptBtn = await page.locator('button:has-text("Tout accepter"), button:has-text("Accept all")').first()
      if (await acceptBtn.count() > 0) { await acceptBtn.click(); await page.waitForTimeout(1500) }
    } catch {}

    // Taper dans la barre de recherche
    const searchBox = await page.locator('input#searchboxinput, input[name="q"], input[aria-label*="echerch"]').first()
    await searchBox.click()
    await searchBox.fill(searchQuery)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(3500)

    // Si liste de résultats → cliquer sur le premier
    const firstResult = await page.locator('a[href*="/maps/place/"]').first()
    if (await firstResult.count() > 0) {
      await firstResult.click()
      await page.waitForTimeout(2500)
    }

    // Cliquer sur l'onglet "Avis"
    try {
      const allBtns = await page.locator('button').all()
      for (const btn of allBtns) {
        const text = (await btn.textContent().catch(() => '')).trim()
        const label = (await btn.getAttribute('aria-label').catch(() => '') || '')
        if (/^avis$/i.test(text) || /avis/i.test(label)) {
          await btn.click()
          await page.waitForTimeout(2000)
          break
        }
      }
    } catch {}

    // Attendre que les blocs data-review-id apparaissent
    try {
      await page.waitForSelector('[data-review-id]', { timeout: 8000 })
    } catch { /* pas d'avis sur cette page */ }

    // Scroller pour charger plus d'avis
    for (let i = 0; i < SCROLL_ROUNDS; i++) {
      await page.evaluate(() => {
        const panel = document.querySelector('[role="main"]')
        if (panel) panel.scrollBy(0, 1500)
      })
      await page.waitForTimeout(1200)
    }

    // Développer les textes tronqués
    try {
      const moreBtns = await page.locator('button[jsaction*="pane.review.expandReview"], button[aria-label*="Voir plus"], button[aria-label*="Plus"]').all()
      for (const btn of moreBtns.slice(0, 20)) { await btn.click().catch(() => {}); await page.waitForTimeout(150) }
    } catch {}

    // Extraction ciblée — uniquement les vrais blocs avis
    const extracted = await page.evaluate((minStars) => {
      const results = []

      // Les avis Google Maps sont dans des éléments avec data-review-id
      const reviewBlocks = Array.from(document.querySelectorAll('[data-review-id]'))

      for (const block of reviewBlocks) {
        // ── Étoiles ──────────────────────────────────────────────────────────
        const starEl = block.querySelector('[role="img"][aria-label]')
        if (!starEl) continue
        const starLabel = starEl.getAttribute('aria-label') || ''
        const starMatch = starLabel.match(/(\d)[,.]?\d*\s*(étoile|star|sur)/i) || starLabel.match(/^(\d)/)
        if (!starMatch) continue
        const rating = parseInt(starMatch[1])
        if (rating < minStars || rating > 5) continue

        // ── Auteur ────────────────────────────────────────────────────────────
        // Le nom est dans un bouton ou lien en tête de bloc, texte court
        let author = ''
        const nameEl = block.querySelector('button[aria-label], a[aria-label], [class*="d4r55"]')
        if (nameEl) {
          author = (nameEl.getAttribute('aria-label') || nameEl.textContent || '')
            .trim().replace(/^Photo de\s+/i, '').slice(0, 80)
        }
        if (!author) {
          // Fallback : premier texte court du bloc
          for (const el of block.querySelectorAll('span, button')) {
            const t = (el.textContent || '').trim()
            if (t.length > 1 && t.length < 50 && !/étoile|star|avis|mois|ago|an |semaine/i.test(t) && !/^\d/.test(t)) {
              author = t; break
            }
          }
        }
        if (!author) continue

        // ── Texte de l'avis ───────────────────────────────────────────────────
        // Chercher l'élément avec le vrai texte de review (>20 chars, pas l'auteur, pas du nav)
        let comment = ''
        // Google Maps met le texte dans un span avec class wiI7pd ou dans [data-expandable-section]
        const textEl = block.querySelector('[data-expandable-section] span, [class*="wiI7pd"], [class*="MyEned"] span')
        if (textEl) {
          comment = (textEl.textContent || '').trim()
        }
        if (!comment) {
          // Fallback : le span le plus long du bloc
          let maxLen = 0
          for (const span of block.querySelectorAll('span')) {
            // Doit être un descendant direct (pas contenir d'autres spans)
            if (span.querySelector('span')) continue
            const t = (span.textContent || '').trim()
            if (t.length > maxLen && t !== author && t.length >= 20 && !/^[\d★\s·]+$/.test(t) && !/étoile|Rédiger|Trier|Présentat/i.test(t)) {
              maxLen = t.length; comment = t
            }
          }
        }

        if (!comment || comment.length < 15) continue

        results.push({ author, rating, comment: comment.slice(0, 600) })
        if (results.length >= 20) break
      }
      return results
    }, MIN_STARS)

    for (const r of extracted) {
      if (isNegative(r.comment)) continue
      reviews.push(r)
    }

    console.log(`  ✅ ${reviews.length} avis récupérés (≥${MIN_STARS}★)`)

    // Debug: si 0 avis, afficher titre de la page
    if (reviews.length === 0) {
      const title = await page.title()
      console.log(`  ℹ️  Page: "${title}"`)
    }

  } catch (err) {
    console.log(`  ❌ Erreur: ${err.message.slice(0, 100)}`)
  }

  return reviews
}

async function main() {
  // Charger les salons depuis Supabase
  const { data: salons } = await supabase.from('salons').select('id, name')
  const salonMap = {}
  salons.forEach(s => { salonMap[s.name.toLowerCase().trim()] = s.id })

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

  let totalImported = 0
  const allReviews = []

  for (const { name, url } of SALON_URLS) {
    const reviews = await scrapeReviews(page, name, url)  // url = search query ici
    if (!reviews.length) continue

    // Match salon ID
    const nameLow = name.toLowerCase().trim()
    let salonId = salonMap[nameLow]
    if (!salonId) {
      const key = Object.keys(salonMap).find(k => k.includes(nameLow.slice(0,6)) || nameLow.includes(k.slice(0,6)))
      if (key) salonId = salonMap[key]
    }
    if (!salonId) { console.log(`  ⚠️  Salon non trouvé en DB: ${name}`); continue }

    const toInsert = reviews.map(r => ({
      salon_id: salonId,
      author_name: r.author,
      rating: Math.min(5, Math.max(1, r.rating)),
      comment: r.comment,
      status: 'approved',
    }))

    allReviews.push(...toInsert)

    const { error } = await supabase.from('reviews')
      .upsert(toInsert, { onConflict: 'salon_id,author_name', ignoreDuplicates: true })
    if (error) console.log(`  ❌ DB: ${error.message}`)
    else totalImported += toInsert.length
  }

  // Sauvegarder un backup JSON
  writeFileSync('./reviews_backup.json', JSON.stringify(allReviews, null, 2))

  // Mettre à jour review_count sur chaque salon
  console.log('\n🔢 Mise à jour des compteurs...')
  for (const salon of salons) {
    const { count } = await supabase.from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('salon_id', salon.id).eq('status', 'approved')
    await supabase.from('salons').update({ review_count: count || 0 }).eq('id', salon.id)
  }

  await browser.close()
  console.log(`\n✅ ${totalImported} avis importés dans Supabase ZWINA DZ !`)
}

main().catch(console.error)
