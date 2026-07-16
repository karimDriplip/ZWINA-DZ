import { createClient } from '@supabase/supabase-js'
const supabase = createClient('https://bbuulfwximoqnxdpuxvs.supabase.co', 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5')
const { data } = await supabase.from('reviews').select('author_name, rating, comment').limit(10).order('created_at', { ascending: false })
console.log(`\n${data.length} avis récents:\n`)
data.forEach(r => console.log(`★${r.rating} | ${r.author_name}\n   "${r.comment?.slice(0,100)}"\n`))
