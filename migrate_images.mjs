import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://ryauhaqpziuvwfwrhryq.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5YXVoYXFweml1dndmd3JocnlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MjE5OTAsImV4cCI6MjA5NTM5Nzk5MH0.u-dAGShuNW-YzeYRVEdJqPi_p2UIJq9ltdit2eOJ4jo'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
const BUCKET = 'Restaurant photo'

function slugify(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

async function downloadImage(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
      'Referer': 'https://www.google.com/',
    },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const ct = res.headers.get('content-type') || 'image/jpeg'
  return { buf, ct }
}

async function main() {
  const { data: restaurants, error } = await supabase.from('restaurants').select('id, name, image_url')
  if (error) { console.error(error); process.exit(1) }
  console.log(`✓ ${restaurants.length} restaurants`)

  let ok = 0, fail = 0
  for (const r of restaurants) {
    if (!r.image_url || !r.image_url.includes('googleusercontent.com')) {
      console.log(`⏭  ${r.name} — pas une URL Google, on garde tel quel`)
      continue
    }
    try {
      const { buf, ct } = await downloadImage(r.image_url)
      const ext = ct.includes('png') ? 'png' : 'jpg'
      const path = `restaurants/${slugify(r.name)}-cover.${ext}`

      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, buf, {
        contentType: ct,
        upsert: true,
      })
      if (upErr) throw upErr

      const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path)

      const { error: updErr } = await supabase.from('restaurants').update({ image_url: publicUrl }).eq('id', r.id)
      if (updErr) throw updErr

      console.log(`✅ ${r.name} → ${publicUrl}`)
      ok++
    } catch (e) {
      console.error(`❌ ${r.name}: ${e.message}`)
      fail++
    }
  }
  console.log(`\nTerminé. ${ok} migrées, ${fail} échecs.`)
}

main().catch(console.error)
