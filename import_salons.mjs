import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const SUPABASE_URL = 'https://bbuulfwximoqnxdpuxvs.supabase.co'
const SUPABASE_KEY = 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// Normalise les catégories
function normalizeCategory(raw) {
  const r = (raw || '').toLowerCase().trim()
  if (r.includes('coiffure') || r.includes('hair')) return 'Coiffure'
  if (r.includes('hammam'))  return 'Hammam'
  if (r.includes('spa'))     return 'Spa'
  if (r.includes('ongle') || r.includes('nail')) return 'Onglerie'
  if (r.includes('massage')) return 'Massage'
  if (r.includes('maquil'))  return 'Maquillage'
  if (r.includes('epil') || r.includes('épil')) return 'Épilation'
  if (r.includes('barbier') || r.includes('barber')) return 'Barbier'
  if (r.includes('institut') || r.includes('beaute') || r.includes('beauté')) return 'Institut'
  return 'Institut'
}

// Extrait note depuis "4,5*"
function parseRating(raw) {
  if (!raw) return 0
  const n = parseFloat(String(raw).replace(',', '.').replace('*', '').trim())
  return isNaN(n) ? 0 : Math.min(5, Math.max(0, n))
}

// Extrait URL image lh3 depuis une URL Google Maps
function extractImageUrl(gmapsUrl) {
  if (!gmapsUrl) return null
  const match = gmapsUrl.match(/https:\/\/lh3\.googleusercontent\.com\/[^!&"]+/)
  if (match) return decodeURIComponent(match[0].split('!')[0])
  return null
}

// Normalise numéro de téléphone
function normalizePhone(raw) {
  if (!raw) return null
  return String(raw).replace(/\s+/g, '').replace(/^0/, '213').replace(/^\+/, '')
}

async function main() {
  const wb = XLSX.readFile('liste salons.xlsx')
  const ws = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1 })
  const headers = rows[0]
  const data = rows.slice(1).filter(r => r[0])

  console.log(`✓ ${data.length} salons à importer`)

  const salons = data.map(r => ({
    name:            String(r[0] || '').trim(),
    category:        normalizeCategory(r[1]),
    address:         String(r[2] || '').trim() || null,
    phone:           normalizePhone(r[3]),
    whatsapp_number: normalizePhone(r[4]),
    image_url:       extractImageUrl(String(r[5] || r[6] || '')),
    description:     null,
    tier:            'FREE',
    is_listed:       true,
    rating:          parseRating(r[7]),
    review_count:    0,
  }))

  salons.forEach(s => console.log(`  → ${s.name} | ${s.category} | ★${s.rating} | img:${s.image_url ? '✓' : '✗'}`))

  const { data: inserted, error } = await supabase.from('salons').insert(salons).select()
  if (error) { console.error('❌ Erreur:', error.message); process.exit(1) }
  console.log(`\n✅ ${inserted.length} salons importés dans Supabase ZWINA DZ !`)
}

main().catch(console.error)
