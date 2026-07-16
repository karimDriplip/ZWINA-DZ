import { createClient } from '@supabase/supabase-js'
const supabase = createClient('https://bbuulfwximoqnxdpuxvs.supabase.co', 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5')

// 1. Supprimer les avis parasites (texte de navigation capturé par erreur)
const JUNK_PATTERNS = [
  'Afficher les lieux',
  'Enregistré',
  'Obtenir l\'appli',
  'Rédiger un avis',
  'Trier',
  'Présentation',
  'Rechercher dans les avis',
  'Ferme',
  'Ouvre à',
  'Institut de beauté ·',
]

const { data: all } = await supabase.from('reviews').select('id, author_name, comment')
const junkIds = all.filter(r =>
  JUNK_PATTERNS.some(p => (r.author_name || '').includes(p) || (r.comment || '').includes(p))
  || (r.comment || '').length > 400  // commentaires trop longs = bruit
).map(r => r.id)

if (junkIds.length > 0) {
  const { error } = await supabase.from('reviews').delete().in('id', junkIds)
  console.log(`🗑️  ${junkIds.length} avis parasites supprimés`)
} else {
  console.log('✅ Aucun avis parasite trouvé')
}

// 2. Nettoyer les noms d'auteur "Photo de X" → "X"
const { data: withPhoto } = await supabase.from('reviews').select('id, author_name').like('author_name', 'Photo de%')
for (const r of (withPhoto || [])) {
  const clean = r.author_name.replace(/^Photo de\s+/i, '').trim()
  await supabase.from('reviews').update({ author_name: clean }).eq('id', r.id)
}
console.log(`✏️  ${(withPhoto||[]).length} noms "Photo de X" nettoyés`)

// 3. Compter ce qui reste
const { count } = await supabase.from('reviews').select('*', { count: 'exact', head: true })
console.log(`\n✅ ${count} avis propres en base`)
