import { createClient } from '@supabase/supabase-js'
import { readFileSync, readdirSync } from 'fs'

const SUPABASE_URL = 'https://bbuulfwximoqnxdpuxvs.supabase.co'
const SUPABASE_KEY = 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// ── Détecte automatiquement le CSV Outscraper le plus récent ─────────────────
function findCSV() {
  const files = readdirSync('.').filter(f => f.endsWith('.csv'))
  if (files.length === 0) {
    console.error('❌ Aucun fichier .csv trouvé dans ce dossier.')
    console.error('   → Exporte les avis depuis Outscraper et place le CSV ici.')
    process.exit(1)
  }
  // Prendre le plus récent
  files.sort((a, b) => b.localeCompare(a))
  console.log(`📄 CSV détecté : ${files[0]}`)
  return files[0]
}

// ── Parser CSV robuste ────────────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.split('\n')
  const headers = parseRow(lines[0])
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue
    const values = parseRow(lines[i])
    const obj = {}
    headers.forEach((h, idx) => { obj[h.trim()] = (values[idx] || '').trim() })
    rows.push(obj)
  }
  return rows
}

function parseRow(line) {
  const result = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i+1] === '"') { current += '"'; i++ }
      else inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current); current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result
}

// ── Construit le commentaire depuis les champs Outscraper ────────────────────
function buildComment(row) {
  // Texte principal en priorité
  if (row['review_text'] && row['review_text'].length > 3) return row['review_text']

  // Champs structurés beauté/salon
  const parts = []
  const fields = [
    ['review_questions_Service', 'Service'],
    ['review_questions_Propreté', 'Propreté'],
    ['review_questions_Proprete', 'Propreté'],
    ['review_questions_Qualité', 'Qualité'],
    ['review_questions_Qualite', 'Qualité'],
    ['review_questions_Ambiance', 'Ambiance'],
    ['review_questions_Prix', 'Prix'],
    ['review_questions_Accueil', 'Accueil'],
    ['review_questions_Résultat', 'Résultat'],
    ['review_questions_Resultat', 'Résultat'],
    ['review_questions_Recommend', ''],
  ]
  for (const [key, label] of fields) {
    if (row[key] && row[key].length > 1) {
      parts.push(label ? `${label} : ${row[key]}` : row[key])
    }
  }
  return parts.length > 0 ? parts.join(' · ') : null
}

// ── Mots-clés à exclure ───────────────────────────────────────────────────────
const NEGATIVE_KEYWORDS = [
  'déconseille', 'deconseille', 'à fuir', 'a fuir',
  'honteux', 'scandale', 'scandaleux', 'catastrophe',
  'worst', 'terrible', 'horrible', 'disgusting', 'avoid',
  'arnaque', 'escroquerie', 'voleur', 'voler',
  'plus jamais', 'jamais plus', 'très mauvais', 'tres mauvais',
  'dégoût', 'degout', 'nul', 'nulle',
]

async function main() {
  const csvPath = findCSV()
  const rows = parseCSV(readFileSync(csvPath, 'utf8'))
  console.log(`✓ ${rows.length} lignes dans le CSV\n`)

  // Charger les salons
  const { data: salons } = await supabase.from('salons').select('id, name')
  console.log(`✓ ${salons.length} salons en base\n`)

  // Map nom → id (lowercase)
  const salonMap = {}
  salons.forEach(s => { salonMap[s.name.toLowerCase().trim()] = s.id })

  // Aliases si le nom CSV diffère légèrement du nom DB
  const ALIASES = {
    "salon d'art": "salon d'art",
    'maison de joëlle': 'maison de joelle',
    'glam ladies maison de beauté': 'glam ladies',
    'pristine beauty salon saïd hamdine': 'pristine beauty salon',
  }
  Object.entries(ALIASES).forEach(([alias, real]) => {
    if (salonMap[real]) salonMap[alias] = salonMap[real]
  })

  let imported = 0, skipped = 0
  const reviews = []
  const seen = new Set()

  for (const row of rows) {
    const csvName = (row['name'] || '').toLowerCase().trim()
    const author  = row['author_title']?.trim()
    let   rating  = parseInt(row['review_rating']) || 0
    const comment = buildComment(row)

    // Auteur + commentaire obligatoires
    if (!author || !comment) { skipped++; continue }

    // Commentaire trop court
    if (comment.trim().length < 10) { skipped++; continue }

    // Filtre mots négatifs
    const lc = comment.toLowerCase()
    if (NEGATIVE_KEYWORDS.some(kw => lc.includes(kw))) { skipped++; continue }

    // Rating 0 = Outscraper n'a pas capturé → avis positif présumé → 4★
    if (rating === 0) rating = 4

    // ★★★ minimum (seuil demandé)
    if (rating < 3) { skipped++; continue }

    // Déduplication
    const dedupKey = `${csvName}|${author}|${rating}`
    if (seen.has(dedupKey)) { skipped++; continue }
    seen.add(dedupKey)

    // Match salon (exact d'abord, puis fuzzy)
    let salonId = salonMap[csvName]
    if (!salonId) {
      const fuzzyKey = Object.keys(salonMap).find(k =>
        k.includes(csvName.slice(0, 7)) || csvName.includes(k.slice(0, 7))
      )
      if (fuzzyKey) salonId = salonMap[fuzzyKey]
    }

    if (!salonId) {
      // Afficher une seule fois par nom non-matché
      if (!seen.has('__unmatched__' + csvName)) {
        seen.add('__unmatched__' + csvName)
        console.warn(`  ⚠️  Salon non trouvé en DB : "${row['name']}"`)
      }
      skipped++; continue
    }

    reviews.push({
      salon_id:    salonId,
      author_name: author,
      rating:      Math.min(5, Math.max(1, rating)),
      comment,
      status:      'approved',
    })
  }

  console.log(`\n📊 ${reviews.length} avis retenus, ${skipped} ignorés\n`)

  if (reviews.length === 0) {
    console.log('Rien à importer.')
    return
  }

  // Upsert par batch de 50
  for (let i = 0; i < reviews.length; i += 50) {
    const batch = reviews.slice(i, i + 50)
    const { error } = await supabase
      .from('reviews')
      .upsert(batch, { onConflict: 'salon_id,author_name', ignoreDuplicates: true })
    if (error) { console.error('❌ Erreur batch:', error.message); continue }
    imported += batch.length
    process.stdout.write(`  → ${imported}/${reviews.length} importés...\r`)
  }

  // Mise à jour des compteurs review_count sur chaque salon
  console.log('\n\n🔢 Mise à jour des compteurs...')
  for (const salon of salons) {
    const { count } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('salon_id', salon.id)
      .eq('status', 'approved')
    await supabase.from('salons').update({ review_count: count || 0 }).eq('id', salon.id)
  }

  console.log(`\n✅ Terminé ! ${imported} avis importés (filtre ≥ 3★).`)
}

main().catch(console.error)
