import { createClient } from '@supabase/supabase-js'
const SUPABASE_URL = 'https://ryauhaqpziuvwfwrhryq.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5YXVoYXFweml1dndmd3JocnlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MjE5OTAsImV4cCI6MjA5NTM5Nzk5MH0.u-dAGShuNW-YzeYRVEdJqPi_p2UIJq9ltdit2eOJ4jo'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

const { data: reviews, error } = await supabase.from('reviews').select('id, restaurant_id, author_name, rating, comment, created_at').order('created_at', { ascending: true })
if (error) { console.error(error); process.exit(1) }
console.log(`Total reviews: ${reviews.length}`)

const seen = new Map()
const toDelete = []
for (const r of reviews) {
  const key = `${r.restaurant_id}|${r.author_name}|${r.rating}|${(r.comment||'').slice(0,40)}`
  if (seen.has(key)) toDelete.push(r.id)
  else seen.set(key, r.id)
}
console.log(`Duplicates to delete: ${toDelete.length}`)

for (let i = 0; i < toDelete.length; i += 50) {
  const batch = toDelete.slice(i, i + 50)
  const { error: delErr } = await supabase.from('reviews').delete().in('id', batch)
  if (delErr) console.error('delete error', delErr.message)
  else console.log(`deleted ${i + batch.length}/${toDelete.length}`)
}

// update counts
const { data: restaurants } = await supabase.from('restaurants').select('id')
for (const rst of restaurants) {
  const { count } = await supabase.from('reviews').select('*', { count: 'exact', head: true }).eq('restaurant_id', rst.id).eq('status', 'approved')
  await supabase.from('restaurants').update({ review_count: count || 0 }).eq('id', rst.id)
}
console.log('Done. Counts updated.')
