import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

const TIERS = [
  {
    id: 'GOLD',
    label: 'Gold',
    priceDA: '8 000 DA',
    priceEUR: '€47',
    color: '#F59E0B',
    colorBg: 'rgba(245,158,11,0.08)',
    colorBorder: 'rgba(245,158,11,0.35)',
    placement: 'Bandeau TOP OF HOMEPAGE + Tête de catégorie',
    featured: true,
    expectedClicks: '40–60 clics/mois',
    conversionRate: '20–30% (8–18 réservations/mois)',
    roi: '17x ROI sur votre abonnement',
    target: 'Restaurants haut de gamme, établis, orientés croissance',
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
    colorBg: 'rgba(156,163,175,0.08)',
    colorBorder: 'rgba(156,163,175,0.25)',
    placement: 'Placement fixe EN TÊTE de catégorie',
    featured: false,
    expectedClicks: '20–30 clics/mois',
    conversionRate: '20–30% (4–9 réservations/mois)',
    roi: '34x ROI sur votre abonnement',
    target: 'Restaurants en croissance, rapport qualité/prix',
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
    colorBg: 'rgba(180,83,9,0.08)',
    colorBorder: 'rgba(180,83,9,0.25)',
    placement: 'Placement rotatif en catégorie (3 spots/semaine)',
    featured: false,
    expectedClicks: '5–10 clics/mois',
    conversionRate: '15–20% (1–2 réservations/mois)',
    roi: '136x ROI sur votre abonnement',
    target: 'Nouveaux restaurants, petit budget, test de plateforme',
    features: [
      'Fiche restaurant complète',
      'Numéro de téléphone affiché',
      'Placement rotatif en catégorie',
      'Résumé mensuel (clics uniquement)',
      'Support email',
    ],
  },
]

const STATS = [
  { num: '200+', label: 'Restaurants listés' },
  { num: '5 000+', label: 'Visiteurs/mois' },
  { num: '40–60', label: 'Clics Gold/mois' },
  { num: '17x', label: 'ROI Gold moyen' },
]

export default function Restaurateurs() {
  const navigate = useNavigate()

  function handleContact(tier) {
    const msg = encodeURIComponent(
      `Bonjour, je suis restaurateur et je souhaite souscrire à l'abonnement ${tier} sur KOUL DZ. Pouvez-vous me contacter ?`
    )
    window.open(`https://wa.me/213000000000?text=${msg}`, '_blank', 'noopener')
  }

  return (
    <div className="page-enter">
      <Navbar />

      {/* HERO */}
      <section className="hero" style={{minHeight:'70vh'}}>
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-badge">🍽️ Espace Restaurateurs</div>
          <h1 className="hero-title" style={{fontSize:'clamp(3rem,10vw,7rem)'}}>
            Boostez votre<br /><span className="highlight">visibilité</span>
          </h1>
          <p className="hero-sub">
            Des milliers d'Algérois cherchent où manger chaque jour.<br />
            Soyez là où ils regardent. En tête de liste.
          </p>
          {/* Badges transformation */}
          <div style={{display:'flex', justifyContent:'center', gap:10, flexWrap:'wrap', marginBottom:40}}>
            {[
              { icon:'🥇', text:'Plateforme N°1 sur Alger' },
              { icon:'📈', text:'Visibilité multipliée par 10' },
              { icon:'💬', text:'Clients directs via WhatsApp' },
              { icon:'⭐', text:'Avis vérifiés qui convertissent' },
              { icon:'🔥', text:'ROI jusqu\'à 136x votre investissement' },
            ].map(b => (
              <div key={b.text} style={{
                display:'flex', alignItems:'center', gap:8,
                background:'rgba(245,158,11,0.08)',
                border:'1px solid rgba(245,158,11,0.25)',
                borderRadius:100, padding:'9px 18px',
                fontSize:'.8rem', fontWeight:700, color:'rgba(245,245,245,0.9)',
              }}>
                <span>{b.icon}</span>{b.text}
              </div>
            ))}
          </div>

          <div className="hero-stats">
            {STATS.map(s => (
              <div key={s.num} className="hero-stat">
                <div className="hero-stat-num">{s.num}</div>
                <div className="hero-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* PLANS */}
      <section style={{padding:'80px 24px',maxWidth:1100,margin:'0 auto'}}>
        <div style={{textAlign:'center',marginBottom:56}}>
          <h2 className="section-title" style={{fontSize:'clamp(2rem,5vw,3.2rem)',marginBottom:12}}>
            Choisissez votre <span className="dot">plan</span>
          </h2>
          <p style={{color:'var(--text-muted)',maxWidth:520,margin:'0 auto',lineHeight:1.6,fontSize:'.95rem'}}>
            Trois niveaux de visibilité. Un objectif commun : vous connecter avec vos futurs clients.
          </p>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:24}}>
          {TIERS.map(t => (
            <div key={t.id} style={{
              background:'var(--card)',
              border:`1px solid ${t.colorBorder}`,
              borderRadius:'var(--radius)',
              padding:32,
              position:'relative',
              boxShadow: t.featured ? `0 0 48px ${t.color}18` : 'none',
              display:'flex', flexDirection:'column',
            }}>
              {t.featured && (
                <div style={{
                  position:'absolute',top:-13,left:'50%',transform:'translateX(-50%)',
                  background:t.color,color:'#000',
                  fontSize:'.62rem',fontWeight:800,letterSpacing:'.14em',
                  padding:'5px 16px',borderRadius:100,whiteSpace:'nowrap',
                }}>⭐ RECOMMANDÉ</div>
              )}

              <div style={{marginBottom:20}}>
                <div style={{fontSize:'.7rem',fontWeight:800,letterSpacing:'.16em',textTransform:'uppercase',color:t.color,marginBottom:10}}>{t.label}</div>
                <div style={{fontFamily:'Bebas Neue',fontSize:'3rem',letterSpacing:'.04em',lineHeight:1}}>{t.priceDA}</div>
                <div style={{fontSize:'.8rem',color:'var(--text-muted)',marginTop:4}}>{t.priceEUR} / mois · sans engagement</div>
              </div>

              <div style={{
                background:t.colorBg,
                border:`1px solid ${t.colorBorder}`,
                borderRadius:10,
                padding:'12px 14px',
                fontSize:'.78rem',
                color:t.color,
                fontWeight:600,
                marginBottom:20,
              }}>
                📍 {t.placement}
              </div>

              <ul style={{listStyle:'none',display:'flex',flexDirection:'column',gap:10,marginBottom:24,flex:1}}>
                {t.features.map(f => (
                  <li key={f} style={{display:'flex',alignItems:'flex-start',gap:10,fontSize:'.88rem',color:'var(--text-muted)'}}>
                    <span style={{color:t.color,fontWeight:800,flexShrink:0,marginTop:1}}>✓</span>{f}
                  </li>
                ))}
              </ul>

              <div style={{
                background:'var(--surface)',
                border:'1px solid var(--border)',
                borderRadius:10,
                padding:'12px 14px',
                marginBottom:20,
                fontSize:'.78rem',
              }}>
                <div style={{color:'var(--text-muted)',marginBottom:6}}>📊 Estimation mensuelle</div>
                <div style={{color:'var(--text)',fontWeight:600,marginBottom:2}}>{t.expectedClicks}</div>
                <div style={{color:'var(--wa)',fontWeight:700}}>{t.roi}</div>
              </div>

              <button
                onClick={() => handleContact(t.label)}
                style={{
                  width:'100%', padding:'14px',
                  borderRadius:'var(--radius-sm)',
                  background: t.featured ? `linear-gradient(135deg, #FCD34D, ${t.color})` : t.colorBg,
                  color: t.featured ? '#000' : t.color,
                  border: t.featured ? 'none' : `1px solid ${t.colorBorder}`,
                  fontWeight:800, fontSize:'.92rem',
                  cursor:'pointer',
                  transition:'opacity .2s, transform .2s',
                  fontFamily:'inherit',
                }}
                onMouseOver={e => { e.currentTarget.style.opacity='.85'; e.currentTarget.style.transform='translateY(-1px)' }}
                onMouseOut={e => { e.currentTarget.style.opacity='1'; e.currentTarget.style.transform='translateY(0)' }}
              >
                {t.featured ? '⭐ Devenir Gold' : `Choisir ${t.label}`}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* COMPARE TABLE */}
      <section style={{padding:'0 24px 80px',maxWidth:900,margin:'0 auto'}}>
        <h3 style={{fontFamily:'Bebas Neue',fontSize:'1.8rem',letterSpacing:'.06em',marginBottom:24,textAlign:'center'}}>
          Comparaison <span style={{color:'var(--gold)'}}>détaillée</span>
        </h3>
        <div style={{overflowX:'auto'}}>
          <table className="admin-table" style={{fontSize:'.85rem'}}>
            <thead>
              <tr>
                <th>Fonctionnalité</th>
                <th style={{color:'#B45309'}}>Bronze</th>
                <th style={{color:'#9CA3AF'}}>Silver</th>
                <th style={{color:'#F59E0B'}}>Gold ★</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Fiche restaurant', '✓', '✓', '✓'],
                ['WhatsApp click-to-call', '✗', '✓', '✓'],
                ['Affichage téléphone', '✓', '✓', '✓'],
                ['Placement accueil (bandeau)', '✗', '✗', '✓ Pleine largeur'],
                ['Tête de catégorie', 'Rotatif', 'Fixe', 'Fixe + prioritaire'],
                ['Analytics', 'Non', 'Mensuel', 'Hebdo + quotidien'],
                ['Rapport email', 'Non', 'Mensuel', 'Hebdomadaire'],
                ['Support', 'Email', 'Standard', 'Prioritaire'],
                ['Prix DA', '2 000 DA', '4 000 DA', '8 000 DA'],
                ['Prix EUR', '€11.75', '€23.50', '€47'],
              ].map(([feat, bronze, silver, gold]) => (
                <tr key={feat}>
                  <td style={{fontWeight:600}}>{feat}</td>
                  <td style={{color: bronze === '✗' ? 'var(--text-dim)' : bronze.startsWith('✓') ? '#B45309' : 'var(--text-muted)'}}>{bronze}</td>
                  <td style={{color: silver === '✗' ? 'var(--text-dim)' : silver.startsWith('✓') || silver === 'Fixe' ? '#9CA3AF' : 'var(--text-muted)'}}>{silver}</td>
                  <td style={{color: gold.startsWith('✓') || gold.startsWith('Fixe') || gold.startsWith('Hebdo') ? '#F59E0B' : 'var(--text-muted)',fontWeight: gold.includes('Pleine') ? 700 : 400}}>{gold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA FINAL */}
      <section style={{
        padding:'80px 24px',
        textAlign:'center',
        background:'linear-gradient(180deg, var(--black) 0%, rgba(245,158,11,0.05) 50%, var(--black) 100%)',
        borderTop:'1px solid var(--border)',
      }}>
        <div className="gold-label" style={{marginBottom:20}}>Commencer maintenant</div>
        <h2 style={{fontFamily:'Bebas Neue',fontSize:'clamp(2.4rem,6vw,4rem)',letterSpacing:'.05em',marginBottom:12}}>
          Prêt à remplir votre salle ?
        </h2>
        <p style={{color:'var(--text-muted)',maxWidth:480,margin:'0 auto 32px',lineHeight:1.6}}>
          Contactez-nous sur WhatsApp — on vous inscrit en moins de 10 minutes et votre restaurant est en ligne le jour même.
        </p>
        <button
          className="detail-wa-btn"
          style={{maxWidth:400,margin:'0 auto',display:'flex'}}
          onClick={() => handleContact('Gold')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.554 4.118 1.523 5.851L0 24l6.335-1.493A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.648-.49-5.177-1.348l-.371-.22-3.763.887.947-3.658-.241-.386A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
          Nous contacter sur WhatsApp
        </button>
      </section>

      <footer className="footer">
        <div className="footer-logo">KOUL <span>DZ</span></div>
        <div className="footer-sub">Les meilleurs restaurants d'Alger</div>
        <div className="footer-links">
          <a href="#" onClick={e=>{e.preventDefault();navigate('/restaurateurs')}}>Espace Restaurateurs</a>
          <a href="#" onClick={e=>{e.preventDefault();navigate('/dashboard')}}>Mon espace</a>
          <a href="#" onClick={e=>{e.preventDefault();navigate('/admin')}} style={{color:'rgba(245,245,245,0.25)',fontSize:'.75rem'}}>Admin</a>
        </div>
        <div className="footer-copy">© 2026 KOUL DZ — Tous droits réservés</div>
      </footer>
    </div>
  )
}
