import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { APP_CONFIG } from '../config.js'

const { colors } = APP_CONFIG

const TIERS = [
  {
    id: 'GOLD',
    label: 'Gold',
    priceDA: '8 000 DA',
    priceEUR: '€47',
    color: colors.accent,
    colorBg: 'rgba(212,175,55,0.08)',
    colorBorder: 'rgba(212,175,55,0.35)',
    placement: 'Bandeau TOP OF HOMEPAGE + Tête de catégorie',
    featured: true,
    expectedClicks: '40–60 clics/mois',
    conversionRate: '20–30% (8–18 réservations/mois)',
    roi: '17x ROI sur votre abonnement',
    target: 'Salons haut de gamme, établis, orientés croissance',
    features: [
      'Bandeau pleine largeur EN TÊTE de l\'accueil',
      'Priorité en tête de toutes les catégories',
      'Bouton WhatsApp click-to-call',
      'Rapport hebdomadaire par email',
      'Suivi des clics + métriques conversations',
      'Analytics complet (jour / semaine / mois)',
      'Support prioritaire',
    ],
  },
  {
    id: 'SILVER',
    label: 'Silver',
    priceDA: '4 000 DA',
    priceEUR: '€23.50',
    color: '#9CA3AF',
    colorBg: 'rgba(156,163,175,0.06)',
    colorBorder: 'rgba(156,163,175,0.2)',
    placement: 'Placement fixe EN TÊTE de catégorie',
    featured: false,
    expectedClicks: '20–30 clics/mois',
    conversionRate: '20–30% (4–9 réservations/mois)',
    roi: '34x ROI sur votre abonnement',
    target: 'Salons en croissance, rapport qualité/prix',
    features: [
      'En tête de votre catégorie',
      'Badge Silver visible',
      'Bouton WhatsApp click-to-call',
      'Rapport mensuel par email',
      'Suivi des clics',
      'Analytics mensuel',
      'Support standard',
    ],
  },
  {
    id: 'BRONZE',
    label: 'Bronze',
    priceDA: '2 000 DA',
    priceEUR: '€11.75',
    color: '#B45309',
    colorBg: 'rgba(180,83,9,0.06)',
    colorBorder: 'rgba(180,83,9,0.2)',
    placement: 'Bouton appel téléphonique direct',
    featured: false,
    expectedClicks: '8–15 clics/mois',
    conversionRate: '20–30% (2–5 réservations/mois)',
    roi: '136x ROI sur votre abonnement',
    target: 'Salons en démarrage, test de la plateforme',
    features: [
      'Fiche salon complète',
      'Bouton Appeler (click-to-call)',
      'Badge Bronze visible',
      'Rapport mensuel léger',
      'Support email',
    ],
  },
]

export default function Gerants() {
  const navigate = useNavigate()

  return (
    <div className="page-enter" style={{background:colors.bgMain}}>
      <Navbar />

      {/* HERO */}
      <section style={{
        minHeight:'60vh',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        textAlign:'center', padding:'120px 24px 60px',
        background:`linear-gradient(160deg, ${colors.bgSection} 0%, ${colors.bgMain} 100%)`,
        position:'relative', overflow:'hidden',
      }}>
        <div style={{
          position:'absolute', top:0, right:'-10%',
          width:400, height:400, borderRadius:'50%',
          background:`radial-gradient(circle, rgba(212,175,55,0.1) 0%, transparent 70%)`,
          pointerEvents:'none',
        }} />
        <div style={{position:'relative', zIndex:1, maxWidth:700}}>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:8,
            background:`rgba(74,14,23,0.06)`, border:`1px solid rgba(74,14,23,0.12)`,
            borderRadius:100, padding:'6px 18px', marginBottom:24,
            fontSize:'.72rem', fontWeight:800, letterSpacing:'.16em',
            textTransform:'uppercase', color:colors.primary,
          }}>
            💅 Espace Gérants
          </div>
          <h1 style={{
            fontFamily:'Bebas Neue',
            fontSize:'clamp(3rem, 9vw, 6rem)',
            letterSpacing:'.04em', lineHeight:.95,
            marginBottom:20, color:colors.primary,
          }}>
            Développez votre<br />
            <span style={{
              background:`linear-gradient(135deg, ${colors.accent}, #c49b20)`,
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
              backgroundClip:'text',
            }}>clientèle beauté</span>
          </h1>
          <p style={{
            fontSize:'clamp(.95rem, 2vw, 1.15rem)',
            color:colors.textMuted, lineHeight:1.7, maxWidth:540, margin:'0 auto',
          }}>
            Des milliers d'Algéroises cherchent un salon chaque jour sur ZWINA DZ.
            Choisissez votre visibilité et soyez trouvée dès aujourd'hui.
          </p>

          {/* Badges transformation */}
          <div style={{display:'flex', justifyContent:'center', gap:10, flexWrap:'wrap', marginTop:28}}>
            {[
              { icon:'🥇', text:'Plateforme N°1 sur Alger' },
              { icon:'📈', text:'Visibilité multipliée par 10' },
              { icon:'💬', text:'Clientes directes via WhatsApp' },
              { icon:'⭐', text:'Avis vérifiés qui convertissent' },
              { icon:'🔥', text:'ROI jusqu\'à 136x votre investissement' },
            ].map(b => (
              <div key={b.text} style={{
                display:'flex', alignItems:'center', gap:8,
                background:`rgba(212,175,55,0.08)`,
                border:`1px solid rgba(212,175,55,0.3)`,
                borderRadius:100, padding:'9px 18px',
                fontSize:'.8rem', fontWeight:700, color:colors.primary,
              }}>
                <span>{b.icon}</span>{b.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TIERS */}
      <section id="nos-offres" className="section" style={{background:colors.bgMain}}>
        <div className="section-header">
          <h2 className="section-title" style={{color:colors.primary}}>
            Nos <span style={{color:colors.accent}}>Offres</span>
          </h2>
        </div>
        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))',
          gap:24, maxWidth:1100, margin:'0 auto',
        }}>
          {TIERS.map(t => (
            <div key={t.id} style={{
              background:colors.white,
              border:`${t.featured ? '2px' : '1px'} solid ${t.featured ? t.color : 'rgba(74,14,23,0.1)'}`,
              borderRadius:'var(--radius)',
              padding:'28px 24px',
              position:'relative',
              boxShadow: t.featured ? `0 8px 32px rgba(212,175,55,0.15)` : '0 2px 12px rgba(74,14,23,0.06)',
              transform: t.featured ? 'scale(1.02)' : 'scale(1)',
              transition:'transform .2s, box-shadow .2s',
            }}>
              {t.featured && (
                <div style={{
                  position:'absolute', top:-14, left:'50%', transform:'translateX(-50%)',
                  background:`linear-gradient(135deg, ${colors.accent}, #c49b20)`,
                  color:'#fff', fontSize:'.65rem', fontWeight:800, letterSpacing:'.14em',
                  textTransform:'uppercase', padding:'4px 16px', borderRadius:100,
                  whiteSpace:'nowrap',
                }}>⭐ Recommandé</div>
              )}

              {/* Header */}
              <div style={{marginBottom:20}}>
                <div style={{
                  fontFamily:'Bebas Neue', fontSize:'1.8rem', letterSpacing:'.06em',
                  color:t.color, marginBottom:4,
                }}>
                  {t.label}
                </div>
                <div style={{fontFamily:'Bebas Neue', fontSize:'2.4rem', color:colors.primary, lineHeight:1}}>
                  {t.priceDA}
                  <span style={{fontSize:'1rem', fontFamily:'inherit', fontWeight:400, color:colors.textMuted}}> /mois</span>
                </div>
                <div style={{fontSize:'.8rem', color:colors.textMuted}}>{t.priceEUR}/mois</div>
              </div>

              {/* ROI badge */}
              <div style={{
                background:`rgba(74,14,23,0.05)`, border:`1px solid rgba(74,14,23,0.1)`,
                borderRadius:8, padding:'8px 12px', marginBottom:20,
                fontSize:'.78rem', color:colors.primary, fontWeight:700,
              }}>
                📈 {t.roi}
              </div>

              {/* Features */}
              <ul style={{listStyle:'none', padding:0, margin:'0 0 20px', display:'flex', flexDirection:'column', gap:8}}>
                {t.features.map(f => (
                  <li key={f} style={{display:'flex', alignItems:'flex-start', gap:8, fontSize:'.85rem', color:colors.textMuted}}>
                    <span style={{color:t.color, flexShrink:0, marginTop:1}}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              {/* Stats */}
              <div style={{
                background:colors.bgSection, borderRadius:8, padding:'12px',
                marginBottom:20, display:'flex', flexDirection:'column', gap:4,
              }}>
                <div style={{fontSize:'.75rem', color:colors.textMuted}}>
                  <strong style={{color:colors.primary}}>Clics estimés :</strong> {t.expectedClicks}
                </div>
                <div style={{fontSize:'.75rem', color:colors.textMuted}}>
                  <strong style={{color:colors.primary}}>Conversion :</strong> {t.conversionRate}
                </div>
                <div style={{fontSize:'.75rem', color:colors.textMuted}}>
                  <strong style={{color:colors.primary}}>Pour qui :</strong> {t.target}
                </div>
              </div>

              <a
                href={`https://wa.me/213555000000?text=Bonjour, je souhaite rejoindre ZWINA DZ en formule ${t.label} (${t.priceDA}/mois)`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  display:'block', textAlign:'center',
                  padding:'13px 20px', borderRadius:'var(--radius-sm)',
                  background: t.featured
                    ? `linear-gradient(135deg, ${colors.primary}, #6b1525)`
                    : `rgba(74,14,23,0.07)`,
                  color: t.featured ? colors.white : colors.primary,
                  border: t.featured ? 'none' : `1.5px solid rgba(74,14,23,0.2)`,
                  fontWeight:700, fontSize:'.9rem', textDecoration:'none',
                  transition:'opacity .2s, transform .2s',
                }}
                onMouseOver={e=>{e.currentTarget.style.opacity='.85';e.currentTarget.style.transform='translateY(-1px)'}}
                onMouseOut={e=>{e.currentTarget.style.opacity='1';e.currentTarget.style.transform='translateY(0)'}}
              >
                Rejoindre en {t.label} →
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer" style={{background:colors.primary, color:colors.white}}>
        <div className="footer-logo" style={{color:colors.white}}>
          ZWINA <span style={{color:colors.accent}}>DZ</span>
        </div>
        <div className="footer-sub" style={{color:'rgba(255,255,255,0.6)'}}>Les meilleurs salons d'Alger</div>
        <div className="footer-links">
          <a href="#" onClick={e=>{e.preventDefault();navigate('/gerants')}} style={{color:'rgba(255,255,255,0.7)'}}>Espace Gérants</a>
          <a href="#" onClick={e=>{e.preventDefault();navigate('/dashboard')}} style={{color:'rgba(255,255,255,0.4)', fontSize:'.8rem'}}>Mon espace</a>
          <a href="#" onClick={e=>{e.preventDefault();navigate('/admin')}} style={{color:'rgba(255,255,255,0.2)', fontSize:'.72rem'}}>Admin</a>
        </div>
        <div className="footer-copy" style={{color:'rgba(255,255,255,0.3)'}}>© 2026 ZWINA DZ — Tous droits réservés</div>
      </footer>
    </div>
  )
}
