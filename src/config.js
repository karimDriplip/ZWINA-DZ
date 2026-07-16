// ── CONFIG ZWINA DZ ─────────────────────────────────────────────────────────
// Modifier ce fichier suffit pour adapter toute l'app

export const APP_CONFIG = {
  // Identité
  appName: 'ZWINA DZ',
  appNameParts: ['ZWINA ', 'DZ'],   // [texte normal, texte coloré]
  tagline: 'Les meilleurs salons d\'Alger',
  description: 'Les meilleures adresses beauté d\'Alger. Photos réelles, avis vérifiés, contact direct en un clic.',
  city: 'Alger',
  segment: 'beauté',                // 'restauration' pour KOUL DZ

  // Palette « L'éclat du luxe »
  colors: {
    primary:    '#4A0E17',   // Bourgogne profond — titres, nav, boutons
    accent:     '#D4AF37',   // Or doré — bordures, icônes premium, hover
    secondary:  '#E5A9A9',   // Quartz rose — catégories, sous-titres
    bgSection:  '#EDD5D5',   // Rose blush intense — sections alternées
    bgMain:     '#F7E8E8',   // Rose blush profond — fond principal
    text:       '#4A0E17',   // Corps de texte
    textMuted:  '#7A4A52',   // Texte secondaire
    white:      '#FFFFFF',
    wa:         '#25D366',   // WhatsApp (inchangé)
  },

  // Catégories
  categories: [
    { slug: 'coiffure',   label: 'Coiffure',   emoji: '✂️', img: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=200&h=200&fit=crop&q=80' },
    { slug: 'hammam',     label: 'Hammam',     emoji: '♨️', img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=200&h=200&fit=crop&q=80' },
    { slug: 'spa',        label: 'Spa',        emoji: '🧖', img: 'https://images.unsplash.com/photo-1620733723572-11c53f73a416?w=200&h=200&fit=crop&q=80' },
    { slug: 'onglerie',   label: 'Onglerie',   emoji: '💅', img: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=200&h=200&fit=crop&q=80' },
    { slug: 'maquillage', label: 'Maquillage', emoji: '💄', img: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=200&h=200&fit=crop&q=80' },
    { slug: 'epilation',  label: 'Épilation',  emoji: '🌸', img: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=200&h=200&fit=crop&q=80' },
    { slug: 'massage',    label: 'Massage',    emoji: '🤲', img: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=200&h=200&fit=crop&q=80' },
    { slug: 'institut',   label: 'Institut',   emoji: '🏛️', img: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=200&h=200&fit=crop&q=80' },
    { slug: 'barbier',    label: 'Barbier',    emoji: '🪒', img: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=200&h=200&fit=crop&q=80' },
    { slug: 'sourcils',   label: 'Sourcils',   emoji: '👁️', img: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=200&h=200&fit=crop&q=80' },
  ],

  // Textes adaptés au segment beauté
  labels: {
    establishment: 'salon',         // 'restaurant' pour KOUL DZ
    establishments: 'salons',
    owner: 'gérant',
    ownerPage: 'Espace Gérants',
    ctaBanner: 'Vous êtes gérant d\'un salon ? → Voir nos offres',
    heroTitle1: 'L\'excellence de',
    heroTitle2: 'la beauté à Alger',
    heroSub: 'Les meilleures adresses beauté d\'Alger. Photos réelles, avis vérifiés, contact direct en un clic.',
    stats: [
      ['100+', 'Salons'],
      ['2 000+', 'Avis clients'],
      ['100%', 'Contacts directs'],
    ],
  },

  // Tiers (mêmes montants, textes adaptés)
  tiers: {
    GOLD:   { priceDA: '8 000 DA', priceEUR: '€47',    roi: '17x ROI' },
    SILVER: { priceDA: '4 000 DA', priceEUR: '€23.50', roi: '34x ROI' },
    BRONZE: { priceDA: '2 000 DA', priceEUR: '€11.75', roi: '136x ROI' },
  },
}
