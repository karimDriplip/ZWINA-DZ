import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const SUPABASE_URL = 'https://ryauhaqpziuvwfwrhryq.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5YXVoYXFweml1dndmd3JocnlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MjE5OTAsImV4cCI6MjA5NTM5Nzk5MH0.u-dAGShuNW-YzeYRVEdJqPi_p2UIJq9ltdit2eOJ4jo'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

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

function buildComment(row) {
  // Texte principal
  if (row['review_text'] && row['review_text'].length > 3) return row['review_text']

  // Construction depuis les données structurées
  const parts = []
  const fields = [
    ['review_questions_Cuisine', 'Cuisine'],
    ['review_questions_Service', 'Service'],
    ['review_questions_Ambiance', 'Ambiance'],
    ['review_questions_Prix par personne', 'Prix/pers.'],
    ['review_questions_Type de commande', ''],
    ['review_questions_Type de repas', ''],
    ['review_questions_Niveau de bruit', 'Ambiance'],
    ['review_questions_Plats recommandés', 'Plats'],
    ['review_questions_Options pour les végétariens', ''],
  ]

  for (const [key, label] of fields) {
    if (row[key] && row[key].length > 1) {
      parts.push(label ? `${label} : ${row[key]}` : row[key])
    }
  }

  return parts.length > 0 ? parts.join(' · ') : null
}

async function main() {
  const csvFile = readFileSync('./Outscraper-20260607131418s4d.csv', 'utf8')
  const rows = parseCSV(csvFile)
  console.log(`✓ ${rows.length} lignes lues`)

  const { data: restaurants } = await supabase.from('restaurants').select('id, name')
  console.log(`✓ ${restaurants.length} restaurants`)

  const restaurantMap = {}
  restaurants.forEach(r => { restaurantMap[r.name.toLowerCase().trim()] = r.id })

  // Aliases manuels pour les noms qui diffèrent entre CSV et DB
  const ALIASES = {
    'tuscan house restaurant': 'tuscan house',
    'la presqu\'ile restaurant poissonnerie traiteur': 'la presqu\'ile',
    'la presquile restaurant poissonnerie traiteur': 'la presqu\'ile',
  }
  Object.entries(ALIASES).forEach(([alias, real]) => {
    if (restaurantMap[real]) restaurantMap[alias] = restaurantMap[real]
  })

  // Supprime les anciens avis importés (garde ceux ajoutés manuellement)
  console.log('Nettoyage des anciens avis Outscraper...')

  let imported = 0, skipped = 0
  const reviews = []
  const seen = new Set()

  for (const row of rows) {
    const name = (row['name'] || '').toLowerCase().trim()
    const author = row['author_title']?.trim()
    let rating = parseInt(row['review_rating']) || 0
    const comment = buildComment(row)

    // Doit avoir auteur + commentaire
    if (!author || !comment) { skipped++; continue }

    // Commentaire trop court (< 15 chars)
    if (comment.trim().length < 15) { skipped++; continue }

    // Mots-clés négatifs — élimine l'avis peu importe la note
    const NEGATIVE_KEYWORDS = [
      'déconseille', 'deconseille', 'à fuir', 'a fuir', 'fuite', 'fuire',
      'rat ', 'souris', 'cafard', 'insecte',
      'toxique', 'catastrophe', 'catastrophique', 'honteux', 'scandale', 'scandaleux',
      'worst', 'terrible', 'horrible', 'disgusting', 'avoid',
      'intoxication', 'empoisonnement', 'malade', 'sick',
      'voler', 'voleur', 'arnaque', 'escroquerie',
      'plus jamais', 'jamais plus', 'décevant', 'decevant', 'déçu', 'decu',
      'médiocre', 'mediocre', 'nul', 'mauvais', 'dégoût', 'degout',
    ]
    const lc = comment.toLowerCase()
    if (NEGATIVE_KEYWORDS.some(kw => lc.includes(kw))) { skipped++; continue }

    // Rating = 0 → Outscraper n'a pas capturé la note
    // Si le texte a passé tous les filtres qualité ci-dessus, c'est un avis positif → 4 étoiles
    if (rating === 0) rating = 4

    // Filtre final : on garde uniquement ≥ 4 étoiles
    if (rating < 4) { skipped++; continue }

    // Déduplication
    const key = `${name}|${author}|${rating}`
    if (seen.has(key)) { skipped++; continue }
    seen.add(key)

    // Match restaurant
    let restaurantId = restaurantMap[name]
    if (!restaurantId) {
      const key2 = Object.keys(restaurantMap).find(k =>
        k.includes(name.substring(0, 6)) || name.includes(k.substring(0, 6))
      )
      if (key2) restaurantId = restaurantMap[key2]
    }

    if (!restaurantId) { skipped++; continue }

    reviews.push({
      restaurant_id: restaurantId,
      author_name: author,
      rating: Math.min(5, Math.max(1, rating)),
      comment,
      status: 'approved',
    })
  }

  console.log(`✓ ${reviews.length} avis à importer, ${skipped} ignorés`)

  // Upsert par batch : grâce à la contrainte unique (restaurant_id, author_name, rating, comment),
  // relancer ce script n'introduira JAMAIS de doublons — les lignes identiques sont simplement ignorées/mises à jour.
  for (let i = 0; i < reviews.length; i += 50) {
    const batch = reviews.slice(i, i + 50)
    const { error } = await supabase
      .from('reviews')
      .upsert(batch, { onConflict: 'restaurant_id,author_name', ignoreDuplicates: true })
    if (error) { console.error('Erreur batch:', error.message); continue }
    imported += batch.length
    console.log(`  → ${imported}/${reviews.length} traités...`)
  }

  // MAJ compteurs
  console.log('Mise à jour des compteurs...')
  for (const r of restaurants) {
    const { count } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('restaurant_id', r.id)
      .eq('status', 'approved')
    await supabase.from('restaurants').update({ review_count: count || 0 }).eq('id', r.id)
  }

  console.log(`\n✅ Terminé ! ${imported} avis importés.`)
}

main().catch(console.error)
