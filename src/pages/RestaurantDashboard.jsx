import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { supabase } from '../lib/supabase.js'

const TIERS = [
  { id: 'BRONZE', label: 'Bronze', price_da: 2000, price_eur: '€11.75', color: '#B45309' },
  { id: 'SILVER', label: 'Silver', price_da: 4000, price_eur: '€23.50', color: '#9CA3AF' },
  { id: 'GOLD',   label: 'Gold ★', price_da: 8000, price_eur: '€47',    color: '#F59E0B' },
]

// ── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { setError('Email ou mot de passe incorrect.'); return }
    onLogin()
  }

  return (
    <div className="page-enter">
      <Navbar />
      <div style={{
        minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
        padding:24, background:'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(245,158,11,0.08) 0%, transparent 70%), var(--black)',
      }}>
        <div style={{width:'100%',maxWidth:420}}>
          <div style={{textAlign:'center',marginBottom:40}}>
            <h1 style={{fontFamily:'Bebas Neue',fontSize:'2.8rem',letterSpacing:'.06em',marginBottom:8,color:'var(--primary)'}}>
              Espace <span style={{color:'var(--gold)'}}>Gérant</span>
            </h1>
            <p style={{color:'var(--text-muted)',fontSize:'.9rem'}}>
              Connectez-vous pour gérer votre visibilité
            </p>
          </div>

          <form onSubmit={handleLogin} style={{
            background:'var(--card)', border:'1px solid var(--border)',
            borderRadius:'var(--radius)', padding:32,
            boxShadow:'0 4px 24px rgba(74,14,23,0.08)',
          }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="restaurant@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div style={{
                background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)',
                borderRadius:8, padding:'10px 14px', fontSize:'.85rem', color:'#EF4444', marginBottom:16,
              }}>{error}</div>
            )}

            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
              style={{marginTop:8}}
            >
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>

            <div style={{textAlign:'center',marginTop:20,fontSize:'.82rem',color:'var(--text-muted)'}}>
              Pas encore inscrit ?{' '}
              <button
                type="button"
                style={{color:'var(--gold)',fontWeight:700,background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit'}}
                onClick={() => navigate('/gerants')}
              >
                Voir nos offres →
              </button>
            </div>
          </form>

          <div style={{
            marginTop:16, padding:'14px 20px',
            background:'rgba(245,158,11,0.06)', border:'1px solid rgba(245,158,11,0.15)',
            borderRadius:'var(--radius-sm)', fontSize:'.8rem', color:'var(--text-muted)', textAlign:'center',
          }}>
            💡 Vous n'avez pas encore de compte ? Contactez-nous sur WhatsApp pour souscrire et recevoir vos accès.
          </div>
        </div>
      </div>
    </div>
  )
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
export default function RestaurantDashboard() {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [tab, setTab] = useState('profil')
  const [restaurant, setRestaurant] = useState(null)
  const [reviews, setReviews] = useState([])
  const [metrics, setMetrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({})
  const [toast, setToast] = useState(null)
  const [saving, setSaving] = useState(false)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Check auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Load restaurant data once logged in
  useEffect(() => {
    if (!session) return
    async function load() {
      setLoading(true)
      // Find restaurant linked to this user email
      const { data: r } = await supabase
        .from('restaurants')
        .select('*')
        .eq('email', session.user.email)
        .single()

      // Fallback: load first restaurant (demo mode)
      const { data: fallback } = !r ? await supabase.from('restaurants').select('*').limit(1).single() : { data: null }

      const restaurant = r || fallback
      if (restaurant) {
        setRestaurant(restaurant)
        setForm(restaurant)
        const { data: rv } = await supabase.from('reviews').select('*').eq('restaurant_id', restaurant.id).order('created_at', { ascending: false }).limit(20)
        setReviews(rv || [])
        const { data: m } = await supabase.from('clicks_and_conversations').select('*').eq('restaurant_id', restaurant.id).order('date', { ascending: false }).limit(7)
        setMetrics(m || [])
      }
      setLoading(false)
    }
    load()
  }, [session])

  async function handleLogout() {
    await supabase.auth.signOut()
    setSession(null)
    setRestaurant(null)
  }

  async function saveProfile() {
    if (!restaurant) return
    setSaving(true)
    const { error } = await supabase.from('restaurants').update({
      name: form.name, address: form.address, phone: form.phone,
      whatsapp_number: form.whatsapp_number, instagram: form.instagram,
      image_url: form.image_url, description: form.description,
      photos: (form.photos || []).filter(p => p.trim()),
    }).eq('id', restaurant.id)
    setSaving(false)
    if (error) { showToast('Erreur lors de la sauvegarde', 'error'); return }
    setRestaurant({ ...restaurant, ...form })
    showToast('Profil mis à jour ✓')
  }

  async function moderateReview(id, status) {
    await supabase.from('reviews').update({ status }).eq('id', id)
    setReviews(rv => rv.map(r => r.id === id ? { ...r, status } : r))
    showToast(status === 'approved' ? 'Avis approuvé ✓' : 'Avis rejeté')
  }

  if (authLoading) return (
    <>
      <Navbar />
      <div className="loading" style={{minHeight:'100vh'}}><div className="spinner" /></div>
    </>
  )

  if (!session) return <LoginScreen onLogin={() => {}} />

  const tier = restaurant ? TIERS.find(t => t.id === restaurant.tier) : null
  const weekClicks = metrics.reduce((s, m) => s + (m.clicks_count || 0), 0)
  const weekConvs = metrics.reduce((s, m) => s + (m.conversations_count || 0), 0)
  const pendingReviews = reviews.filter(r => r.status === 'pending')

  if (loading) return (
    <>
      <Navbar />
      <div className="loading" style={{minHeight:'100vh'}}><div className="spinner" />Chargement…</div>
    </>
  )

  return (
    <div className="page-enter">
      <Navbar />
      <div className="admin-wrap">

        {/* HEADER */}
        <div className="admin-header">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16}}>
            <div style={{display:'flex',alignItems:'center',gap:14}}>
              {restaurant?.image_url
                ? <img src={restaurant.image_url} alt={restaurant?.name} style={{width:56,height:56,borderRadius:12,objectFit:'cover'}} />
                : <div style={{width:56,height:56,borderRadius:12,background:'var(--surface)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.8rem'}}>🍽️</div>
              }
              <div>
                <h1 className="admin-title" style={{fontSize:'2rem'}}>{restaurant?.name || 'Mon restaurant'}</h1>
                {tier && <span style={{fontSize:'.72rem',fontWeight:800,letterSpacing:'.12em',textTransform:'uppercase',color:tier.color}}>{tier.label} · {tier.price_da.toLocaleString()} DA/mois</span>}
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{padding:'8px 16px',borderRadius:8,background:'var(--surface)',border:'1px solid var(--border)',color:'var(--text-muted)',fontWeight:600,fontSize:'.82rem',cursor:'pointer',fontFamily:'inherit'}}
            >Déconnexion</button>
          </div>
        </div>

        {/* METRICS */}
        <div className="metrics-grid">
          <div className="metric-card"><div className="metric-label">Clics cette semaine</div><div className="metric-value">{weekClicks}</div><div className="metric-sub">profil visité</div></div>
          <div className="metric-card"><div className="metric-label">Conversations WhatsApp</div><div className="metric-value">{weekConvs}</div><div className="metric-sub">contacts directs</div></div>
          <div className="metric-card"><div className="metric-label">Note moyenne</div><div className="metric-value" style={{color:'#F59E0B'}}>★ {Number(restaurant?.rating||0).toFixed(1)}</div><div className="metric-sub">{reviews.filter(r=>r.status==='approved').length} avis</div></div>
          <div className="metric-card"><div className="metric-label">Avis en attente</div><div className="metric-value">{pendingReviews.length}</div><div className="metric-sub">à modérer</div></div>
        </div>

        {/* TABS */}
        <div className="admin-tabs">
          <button className={`tab-btn ${tab==='profil'?'active':''}`} onClick={()=>setTab('profil')}>Profil</button>
          <button className={`tab-btn ${tab==='avis'?'active':''}`} onClick={()=>setTab('avis')}>
            Avis {pendingReviews.length > 0 && <span style={{color:'var(--gold)',marginLeft:4}}>({pendingReviews.length})</span>}
          </button>
          <button className={`tab-btn ${tab==='abonnement'?'active':''}`} onClick={()=>setTab('abonnement')}>Abonnement</button>
        </div>

        {tab === 'profil' && (
          <div style={{maxWidth:560}}>
            <div style={{display:'grid',gap:14}}>
              {[
                ['name','Nom du restaurant'],
                ['address','Adresse'],
                ['phone','Téléphone'],
                ['whatsapp_number','Numéro WhatsApp'],
                ['instagram','Instagram'],
                ['image_url','URL de la photo principale'],
              ].map(([key,label]) => (
                <div key={key} className="form-group" style={{margin:0}}>
                  <label className="form-label">{label}</label>
                  <input className="form-input" type="text" value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:e.target.value}))} />
                </div>
              ))}
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" value={form.description||''} onChange={e => setForm(f=>({...f,description:e.target.value}))} />
              </div>

              {/* GALERIE PHOTOS */}
              <div className="form-group" style={{margin:0}}>
                <label className="form-label">Galerie photos</label>

                {/* Grille des photos existantes */}
                {(form.photos||[]).length > 0 && (
                  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(100px,1fr))',gap:8,marginBottom:12}}>
                    {(form.photos||[]).map((url,i) => (
                      <div key={i} style={{position:'relative',borderRadius:10,overflow:'hidden',aspectRatio:'1'}}>
                        <img src={url} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} onError={e=>e.target.src='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23222" width="100" height="100"/><text fill="%23555" x="50%" y="50%" text-anchor="middle" dy=".3em">❌</text></svg>'} />
                        <button
                          type="button"
                          onClick={() => setForm(f=>({...f,photos:(f.photos||[]).filter((_,j)=>j!==i)}))}
                          style={{
                            position:'absolute',top:4,right:4,
                            width:22,height:22,borderRadius:'50%',
                            background:'rgba(0,0,0,0.7)',border:'none',
                            color:'#fff',fontSize:'.7rem',cursor:'pointer',
                            display:'flex',alignItems:'center',justifyContent:'center',
                          }}
                        >✕</button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload depuis l'ordinateur */}
                <label style={{
                  display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
                  gap:8,padding:'24px',
                  background:'var(--surface)',border:'2px dashed var(--border)',borderRadius:12,
                  cursor:'pointer',transition:'border-color .2s',
                }}
                onMouseOver={e=>e.currentTarget.style.borderColor='var(--gold)'}
                onMouseOut={e=>e.currentTarget.style.borderColor='var(--border)'}
                >
                  <span style={{fontSize:'2rem'}}>📷</span>
                  <span style={{fontSize:'.85rem',fontWeight:600}}>Cliquer pour ajouter des photos</span>
                  <span style={{fontSize:'.75rem',color:'var(--text-muted)'}}>JPG, PNG, WEBP — max 5MB par photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    style={{display:'none'}}
                    onChange={async e => {
                      const files = Array.from(e.target.files)
                      if (!files.length) return
                      showToast('Upload en cours…')
                      const uploaded = []
                      for (const file of files) {
                        const ext = file.name.split('.').pop()
                        const path = `${restaurant.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
                        const { error } = await supabase.storage.from('Restaurant photo').upload(path, file)
                        if (error) { showToast('Erreur upload: ' + error.message, 'error'); continue }
                        const { data: { publicUrl } } = supabase.storage.from('Restaurant photo').getPublicUrl(path)
                        uploaded.push(publicUrl)
                      }
                      if (uploaded.length) {
                        setForm(f => ({...f, photos: [...(f.photos||[]), ...uploaded]}))
                        showToast(`${uploaded.length} photo(s) ajoutée(s) ✓`)
                      }
                      e.target.value = ''
                    }}
                  />
                </label>
              </div>

              <button className="btn-gold" style={{width:'fit-content',padding:'12px 32px'}} onClick={saveProfile} disabled={saving}>
                {saving ? 'Sauvegarde…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        )}

        {tab === 'avis' && (
          <div style={{overflowX:'auto'}}>
            <table className="admin-table">
              <thead><tr><th>Auteur</th><th>Note</th><th>Commentaire</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {reviews.map(rv => (
                  <tr key={rv.id}>
                    <td style={{fontWeight:600}}>{rv.author_name}</td>
                    <td style={{color:'#F59E0B'}}>{'★'.repeat(rv.rating)}</td>
                    <td style={{color:'var(--text-muted)',maxWidth:240,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{rv.comment}</td>
                    <td><span className={`status-dot ${rv.status==='approved'?'active':rv.status==='pending'?'pending':'inactive'}`} />{rv.status}</td>
                    <td>
                      {rv.status === 'pending' && (
                        <div className="action-btns">
                          <button className="btn-sm btn-approve" onClick={()=>moderateReview(rv.id,'approved')}>Approuver</button>
                          <button className="btn-sm btn-reject" onClick={()=>moderateReview(rv.id,'rejected')}>Rejeter</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reviews.length === 0 && <div className="empty-state"><span className="emoji">💬</span>Aucun avis pour l'instant</div>}
          </div>
        )}

        {tab === 'abonnement' && (
          <div>
            {tier && (
              <div style={{background:'var(--surface)',border:`1px solid ${tier.color}44`,borderRadius:'var(--radius)',padding:24,marginBottom:24,maxWidth:400}}>
                <div style={{fontSize:'.72rem',fontWeight:800,letterSpacing:'.14em',textTransform:'uppercase',color:tier.color,marginBottom:8}}>Abonnement actuel</div>
                <div style={{fontFamily:'Bebas Neue',fontSize:'2.2rem',letterSpacing:'.04em'}}>{tier.label}</div>
                <div style={{color:'var(--text-muted)',fontSize:'.85rem',marginTop:4}}>{tier.price_da.toLocaleString()} DA / mois · {tier.price_eur}</div>
              </div>
            )}
            <p style={{color:'var(--text-muted)',fontSize:'.88rem',marginBottom:16}}>
              Pour changer d'abonnement, contactez-nous sur WhatsApp.
            </p>
            <button
              className="detail-wa-btn"
              style={{maxWidth:360,display:'flex'}}
              onClick={() => {
                const msg = encodeURIComponent('Bonjour, je souhaite modifier mon abonnement ZWINA DZ.')
                window.open(`https://wa.me/213000000000?text=${msg}`, '_blank')
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.554 4.118 1.523 5.851L0 24l6.335-1.493A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.648-.49-5.177-1.348l-.371-.22-3.763.887.947-3.658-.241-.386A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
              Modifier mon abonnement
            </button>
          </div>
        )}
      </div>

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  )
}
