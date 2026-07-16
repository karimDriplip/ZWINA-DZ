import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://bbuulfwximoqnxdpuxvs.supabase.co'
const SUPABASE_KEY = 'sb_publishable_d6Wzed5AfhhkMZBTWDVs1w_NgSxaej5'
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// Extrait l'URL lh3 depuis une URL Google Maps et augmente la taille
function extractPhoto(gmapsUrl) {
  // Décoder d'abord l'URL entière (les photos sont URL-encodées dans les params Maps)
  const decoded = decodeURIComponent(gmapsUrl)
  const match = decoded.match(/https:\/\/lh3\.googleusercontent\.com\/[^\s!&"]+/)
  if (!match) return null
  let url = match[0]
  // Nettoyer les suffixes de taille et imposer w800
  url = url.replace(/=w\d+[-h\d+]*-k-no.*$/, '').replace(/=w\d+.*$/, '')
  return url + '=w800-h600-k-no'
}

// Mapping nom (mots-clés lowercase) → URL Google Maps
const PHOTO_MAP = [
  {
    keywords: ['emerya'],
    gmaps: 'https://www.google.com/maps/place/Emerya+Sidi+Yahia/@36.7403452,3.0397679,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgMCgo-bk5wE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAH0MqFWPIL-UrGjjdgMhI0-D4if7aYwsgMJwVNTbV_mBiwdWiG1Z8RZYkvhdiYo5Ooae3Y-8Xg5ZX4w8f3LX6DRUDloAFJIPcQgqnznYgNsLYyEDRTvM0W4HCE4NXVM2HhjORHZFw%3Dw203-h152-k-no!7i4000!8i3000',
  },
  {
    keywords: ['glam', 'glam ladies'],
    gmaps: 'https://www.google.com/maps/place/Glam+Ladies,+Maison+De+Beaut%C3%A9/@36.7399247,3.0386356,3a,75.7y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgID23bzf-QE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAHfyXDI73bwwn0AC2nrtEdg58kNy5pHs3QijyuAn2ljDOLyhQ-u4APvS80L8Lce_msMyTGXyMNdr_8le2tU6DfHpmlIgnXNnleKNoWJCeiVNCugt2CSs24vjXDz0UsiauLOFR8E7w%3Dw203-h114-k-no',
  },
  {
    keywords: ['elamira', 'dania'],
    gmaps: 'https://www.google.com/maps/place/ELAMIRA+DANIA/@36.7391146,2.9981918,3a,75y/data=!3m8!1e2!3m6!1sCIABIhB2-2lfbQmGXfOtPBv-E7-l!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAEctF8WnrWhTviD8bkwqIjB7sLm1f1KfjWwaNZS74EeptrR-RCwKsAnTPrturHimGC0Qf9Fl5jWFZTDQWxByfAMUOuIMkv5x18WaiV3Zvh4gUOD0Yl031i3aXPIZg08IiUJqUmMsOU3rv-8%3Dw203-h360-k-no',
  },
  {
    keywords: ['katia'],
    gmaps: 'https://www.google.com/maps/place/salon+de+coiffure+katia/@36.7360663,3.0335229,3a,75y,90t/data=!3m8!1e2!3m6!1sCIABIhADydERYw9PxGfutfgACHCv!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAHy0jD7FWuvbFui1Qlk5QBGP3fSiDriOlYTFji7n7G4BxRknCmoxmeU2LJnCImyfbSEncuo9Icyns4J0stXABlbFou-TkLQmh11961vny6FsO1B7K-D1QkifVAcZ93kxHR8-HSE7aTY6yr6%3Dw203-h360-k-no',
  },
  {
    keywords: ['hair spot', 'hairspot'],
    gmaps: 'https://www.google.com/maps/place/The+Hair+Spot+Beauty+Salon/@36.7249419,2.988629,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIChstaj2gE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAHIqPyncpZyMVg-CeqiYwaAfEAVfo01QwYwR8YfJaJ34d3mryxM8qAdyKjSH8UJ670QS3GLkCIZ32NxJM-5tNiU69nB_6TzivPnn1q5l9QZcekei_1-VUqDrim0UOko1Aa_QG2kBw%3Dw203-h270-k-no',
  },
  {
    keywords: ["salon d'art", 'art'],
    gmaps: 'https://www.google.com/maps/place/Salon+de+coiffure+-+Salon+d\'Art/@36.7358127,3.0014297,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIC-z4LTUA!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAEccikO8OJOOeDJ4q1k7ST6ZJJroC_rgitGG9yBY191p2A9_U_O_ghC69YCNi_eYLSXT10Gi1w8ahGcqEw8wzAryy2V_47eOkl1mTem_rbTmeIY_EHmW7N2bHS_t9Iy-m_TjIQW%3Dw203-h203-k-no',
  },
  {
    keywords: ['zouina'],
    gmaps: 'https://www.google.com/maps/place/Salon+De+Coiffure+Zouina/@36.7399732,3.0364563,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIDaockQ!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAHE3oxO4JFgB69DWXbLLLwHugtYiAHvggCIVW72-TEJ09KFHXiGFCL0JpxKy3NApPQjHLStuUaxmj8Jq6iFnG73hUvdV_inNCHPE7B_IFbhHG5Uia4DIFJVHVE2_0CfJ8KNKw%3Dw86-h114-k-no',
  },
  {
    keywords: ['dentelle'],
    gmaps: 'https://www.google.com/maps/place/Dentelle+beaut%C3%A9/@36.7301525,3.0339714,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIDBuYHqZQ!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAFpV1NMJX9yoT8av2d0N2pSb4FXlY0l66Ywp7CqbfqCRsh2906sznHSuxqHavLRdi4m0zdYo8MPIIveDcpofXCysNf41s330iXD8GBEwcsRMV-8gzt4wp-F8IiMy7GazSvgAxDm%3Dw203-h135-k-no',
  },
  {
    keywords: ['pristine'],
    gmaps: 'https://www.google.com/maps/place/Pristine+beauty+salon+said+hamdine/@36.7370243,3.0327901,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgICb3Jdo!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAGs93PkCQE76vPjcfqAr82ZSDbZcQpfhZOAko0vJtDx6jl_DH_4ewrMqaxkXFUjCTKaramwA5-VFecT84Uk0o_FfGxzIXlvMKUhD7xC7haCvSvdvwaauOfdUrn8OEb3sOD4%3Dw86-h114-k-no',
  },
  {
    keywords: ['syphax'],
    gmaps: 'https://www.google.com/maps/place/Institut+de+beaut%C3%A9+syphax/@36.7390777,3.0349711,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIDfjL-kBQ!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAEFc3E7_QRbRsg8FWPVbA0tjTpa1Z7aCZdHi214pyeynhCTW572tXyjJwDWvPsWLiLTzgzpRqVdmTSQ1zQ6CQ97mXORC1nOkUdRHQMZTPL86Uly1cjg1PTIP0YbRCm9ekPcdWLR%3Dw203-h152-k-no',
  },
  {
    keywords: ['ahlem', 'el ahlem'],
    gmaps: 'https://www.google.com/maps/place/Salon+De+Coiffure+El+Ahlem/@36.7395813,3.0387353,3a,75.1y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIDchde3igE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAGhHXmj9zUdAIAY_wpzXtCJ09WAZpKjRuL0YtA4zA5XqOY5J09A8n0OYpx5xBbzwCFYqr1BYIbr6auMww45cOB7hrXcALNbfWbJULN23rEs3k5MeB_C3xAnm7pKEM0utHRsJ4PO%3Dw152-h86-k-no',
  },
  {
    keywords: ['joelle', 'maison de joelle'],
    // Photo extraite de l'URL coordonnées (URL 11 dans la liste)
    gmaps: 'https://www.google.com/maps/@36.7347961,3.0331614,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgICquPz1nwE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FAPNQkAEBUJMJ38_mVlBh8q5ZDFOyDEiMBP4rU1mcmnZKANebMA33mGQH_Jf-Dkes0kOqxQFKtPXFQmQkkZSdX3eFIRJFZz65jGuPCJkXTQnYyyTRR2P68FGnS-Wmkj4EWD1B9qoSNdgP%3Dw152-h86-k-no',
  },
]

async function main() {
  const { data: salons, error } = await supabase.from('salons').select('id, name, image_url')
  if (error) { console.error('❌', error.message); process.exit(1) }

  console.log(`\n📋 ${salons.length} salons en base:\n`)
  salons.forEach(s => console.log(`  ${s.id} | ${s.name} | img:${s.image_url ? '✓' : '✗'}`))

  let updated = 0
  for (const salon of salons) {
    const nameLow = salon.name.toLowerCase()
    const match = PHOTO_MAP.find(p => p.keywords.some(k => nameLow.includes(k)))
    if (!match) { console.log(`  ⚠️  Pas de photo pour: ${salon.name}`); continue }

    const photoUrl = extractPhoto(match.gmaps)
    if (!photoUrl) { console.log(`  ⚠️  Extraction échouée pour: ${salon.name}`); continue }

    const { error: err } = await supabase
      .from('salons')
      .update({ image_url: photoUrl })
      .eq('id', salon.id)

    if (err) {
      console.log(`  ❌ ${salon.name}: ${err.message}`)
    } else {
      console.log(`  ✅ ${salon.name} → photo mise à jour`)
      updated++
    }
  }

  console.log(`\n✨ ${updated} / ${salons.length} salons mis à jour avec leurs photos.`)
}

main().catch(console.error)
