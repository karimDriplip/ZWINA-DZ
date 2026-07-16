import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { supabase } from '../lib/supabase.js'
import { APP_CONFIG } from '../config.js'

const { colors, categories: CAT_LIST } = APP_CONFIG

const EMPTY_FORM = {
  name: '', category: 'Coiffure', address: '', phone: '',
  whatsapp_number: '', instagram: '', image_url: '',
  description: '', tier: 'FREE', is_listed: false,
  rating: '', review_count: '',
}

const EMPTY_REVIEW_FORM = { salon_id: '', author_name: '', rating: 5, comment: '' }

const CATEGORIES = CAT_LIST.map(c => c.label)
const TIERS = ['FREE','BRONZE','SILVER','GOLD']
const ADMIN_EMAILS = ['karim.b@big4pm.com']

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setLoading(false); setError('Email ou mot de passe incorrect.'); return }
    if (!ADMIN_EMAILS.includes(data.user?.email)) {
      await supabase.auth.signOut()
      setLoading(false)
      setError("Cet accès est réservé à l'équipe ZWINA DZ.")
      return
    }
    setLoading(false)
    onLogin()
  }

  return (
    <div className="page-enter" style={{background:colors.bgMain}}>
      <Navbar />
      <div style={{
        minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
        padding:24,
        background:`radial-gradient(ellipse 80% 60% at 50% 30%, rgba(212,175,55,0.08) 0%, transparent 70%), ${colors.bgSection}`,
      }}>
        <div style={{width:'100%',maxWidth:420}}>
          <div style={{textAlign:'center',marginBottom:40}}>
            <h1 style={{fontFamily:'Bebas Neue',fontSize:'2.6rem',letterSpacing:'.06em',marginBottom:8,color:colors.primary}}>
              Panel <span style={{color:colors.accent}}>Admin</span>
            </h1>
            <p style={{color:colors.textMuted,fontSize:'.85rem'}}>
              Accès réservé — ZWINA DZ
            </p>
          </div>

          <form onSubmit={handleLogin} style={{
            background:colors.white, border:`1px solid rgba(74,14,23,0.1)`,
            borderRadius:'var(--radius)', padding:32,
            boxShadow:'0 4px 24px rgba(74,14,23,0.08)',
          }}>
            <div className="form-group">
              <label className="form-label" style={{color:colors.textMuted}}>Email</label>
              <input className="form-input" type="email" placeholder="admin@zwinадz.com"
                value={email} onChange={e => setEmail(e.target.value)} required autoFocus
                style={{border:`1.5px solid rgba(74,14,23,0.15)`, color:colors.primary}} />
            </div>
            <div className="form-group">
              <label className="form-label" style={{color:colors.textMuted}}>Mot de passe</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required
                style={{border:`1.5px solid rgba(74,14,23,0.15)`, color:colors.primary}} />
            </div>

            {error && (
              <div style={{
                background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)',
                borderRadius:8, padding:'10px 14px', fontSize:'.85rem', color:'#dc2626', marginBottom:16,
              }}>{error}</div>
            )}

            <button type="submit" disabled={loading} style={{
              width:'100%', padding:'13px', border:'none',
              background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
              color:colors.white, fontWeight:700, fontSize:'1rem',
              borderRadius:'var(--radius-sm)', cursor:'pointer', fontFamily:'inherit',
              marginTop:8, opacity: loading ? .7 : 1,
            }}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function AdminPanelInner() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('salons')
  const [salons, setSalons] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [toast, setToast] = useState(null)
  const [search, setSearch] = useState('')
  const [filterTier, setFilterTier] = useState('')
  const [mapsUrl, setMapsUrl] = useState('')
  const [mapsExtracted, setMapsExtracted] = useState(null)
  const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW_FORM)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function loadSalons() {
    setLoading(true)
    const { data } = await supabase.from('salons').select('*').order('created_at', { ascending: false })
    setSalons(data || [])
    setLoading(false)
  }

  async function loadReviews() {
    const { data } = await supabase.from('reviews').select('*, salons(name)').order('created_at', { ascending: false }).limit(60)
    setReviews(data || [])
  }

  useEffect(() => { loadSalons(); loadReviews() }, [])

  async function saveSalon() {
    const payload = {
      ...form,
      is_listed: Boolean(form.is_listed),
      rating: form.rating === '' ? 0 : Number(form.rating),
      review_count: form.review_count === '' ? 0 : Number(form.review_count),
    }
    if (editId) {
      const { error } = await supabase.from('salons').update(payload).eq('id', editId)
      if (error) { showToast('Erreur', 'error'); return }
      showToast('Salon mis à jour ✓')
    } else {
      const { error } = await supabase.from('salons').insert(payload)
      if (error) { showToast('Erreur', 'error'); return }
      showToast('Salon ajouté ✓')
    }
    setModal(null); setForm(EMPTY_FORM); setEditId(null)
    loadSalons()
  }

  async function deleteSalon(id) {
    if (!confirm('Supprimer ce salon ?')) return
    await supabase.from('salons').delete().eq('id', id)
    showToast('Supprimé')
    loadSalons()
  }

  async function moderateReview(id, status) {
    await supabase.from('reviews').update({ status }).eq('id', id)
    showToast(status === 'approved' ? 'Avis approuvé ✓' : 'Avis rejeté')
    loadReviews()
  }

  async function saveReview() {
    if (!reviewForm.salon_id || !reviewForm.author_name.trim() || !reviewForm.comment.trim()) {
      showToast('Salon, auteur et commentaire requis', 'error'); return
    }
    const { error } = await supabase.from('reviews').insert({
      salon_id: reviewForm.salon_id,
      author_name: reviewForm.author_name.trim(),
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment.trim(),
      status: 'approved',
    })
    if (error) {
      showToast(error.code === '23505' ? 'Cet avis existe déjà pour ce salon' : 'Erreur', 'error')
      return
    }
    showToast('Avis ajouté ✓')
    setModal(null); setReviewForm(EMPTY_REVIEW_FORM)
    loadReviews(); loadSalons()
  }

  function openEdit(s) {
    setForm({ ...EMPTY_FORM, ...s })
    setEditId(s.id)
    setModal('edit')
  }

  function extractFromMapsUrl(url) {
    const result = { name: '', image_url: '' }
    if (!url?.trim()) return null
    try {
      const nameMatch = url.match(/\/maps\/place\/([^/@?+]+)/)
      if (nameMatch) {
        result.name = decodeURIComponent(nameMatch[1].replace(/\+/g, ' ')).trim()
      }
      const decoded = decodeURIComponent(url)
      const lh3Match = decoded.match(/https:\/\/lh3\.googleusercontent\.com\/[^\s"'&<>]+/)
      if (lh3Match) {
        result.image_url = lh3Match[0].replace(/=w\d+.*$/, '') + '=w800-h600-k-no'
      }
    } catch {}
    return (result.name || result.image_url) ? result : null
  }

  function handleMapsImport() {
    const extracted = extractFromMapsUrl(mapsUrl)
    if (!extracted) { showToast('URL non reconnue', 'error'); return }
    setMapsExtracted(extracted)
    setForm(f => ({
      ...f,
      ...(extracted.name ? { name: extracted.name } : {}),
      ...(extracted.image_url ? { image_url: extracted.image_url } : {}),
    }))
    showToast('Données extraites ✓')
  }

  const filtered = salons.filter(s => {
    const matchSearch = s.name?.toLowerCase().includes(search.toLowerCase())
    const matchTier = !filterTier || s.tier === filterTier
    return matchSearch && matchTier
  })

  // Tier badge styles
  const tierStyle = (tier) => ({
    padding:'3px 8px', borderRadius:6, fontSize:'.7rem', fontWeight:800,
    background: tier==='GOLD' ? 'rgba(212,175,55,0.15)' : tier==='SILVER' ? 'rgba(156,163,175,0.12)' : tier==='BRONZE' ? 'rgba(180,83,9,0.12)' : 'rgba(74,14,23,0.06)',
    color: tier==='GOLD' ? colors.accent : tier==='SILVER' ? '#9CA3AF' : tier==='BRONZE' ? '#B45309' : colors.textMuted,
  })

  return (
    <div className="page-enter" style={{background:colors.bgMain}}>
      <Navbar />
      <div className="admin-wrap">
        <div className="admin-header">
          <h1 className="admin-title" style={{color:colors.primary}}>
            Panel <span style={{color:colors.accent}}>Admin</span>
          </h1>
          <p style={{color:colors.textMuted,fontSize:'.9rem',marginTop:4}}>
            Gestion ZWINA DZ — {salons.length} salons
          </p>
        </div>

        {/* METRICS */}
        <div className="metrics-grid">
          {[
            ['Total', salons.length, 'salons', colors.primary],
            ['Gold', salons.filter(s=>s.tier==='GOLD').length, 'partenaires', colors.accent],
            ['Silver', salons.filter(s=>s.tier==='SILVER').length, 'partenaires', '#9CA3AF'],
            ['Bronze', salons.filter(s=>s.tier==='BRONZE').length, 'partenaires', '#B45309'],
            ['Avis', reviews.filter(r=>r.status==='pending').length, 'en attente', colors.secondary],
          ].map(([label, val, sub, color]) => (
            <div key={label} className="metric-card" style={{background:colors.white, border:`1px solid rgba(74,14,23,0.08)`}}>
              <div className="metric-label" style={{color:colors.textMuted}}>{label}</div>
              <div className="metric-value" style={{color}}>{val}</div>
              <div className="metric-sub" style={{color:colors.textMuted}}>{sub}</div>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div className="admin-tabs">
          <button
            className={`tab-btn ${tab==='salons'?'active':''}`}
            onClick={()=>setTab('salons')}
            style={tab==='salons' ? {borderBottom:`2px solid ${colors.accent}`, color:colors.primary} : {color:colors.textMuted}}
          >Salons</button>
          <button
            className={`tab-btn ${tab==='reviews'?'active':''}`}
            onClick={()=>setTab('reviews')}
            style={tab==='reviews' ? {borderBottom:`2px solid ${colors.accent}`, color:colors.primary} : {color:colors.textMuted}}
          >
            Avis {reviews.filter(r=>r.status==='pending').length > 0 &&
              <span style={{color:colors.accent,marginLeft:4}}>({reviews.filter(r=>r.status==='pending').length})</span>}
          </button>
        </div>

        {tab === 'salons' && (
          <>
            <div style={{display:'flex',gap:12,marginBottom:20,flexWrap:'wrap'}}>
              <input
                className="form-input" style={{maxWidth:280,flex:1,border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                placeholder="Rechercher un salon…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select className="form-input" style={{maxWidth:160,border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                value={filterTier} onChange={e => setFilterTier(e.target.value)}>
                <option value="">Tous les tiers</option>
                {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <button onClick={() => { setForm(EMPTY_FORM); setEditId(null); setMapsUrl(''); setMapsExtracted(null); setModal('add') }} style={{
                padding:'10px 20px', borderRadius:'var(--radius-sm)',
                background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
                color:colors.white, border:'none', fontWeight:700,
                cursor:'pointer', fontFamily:'inherit',
              }}>+ Ajouter</button>
            </div>
            {loading
              ? <div className="loading"><div className="spinner" />Chargement…</div>
              : <div style={{overflowX:'auto'}}>
                <table className="admin-table">
                  <thead>
                    <tr style={{background:colors.bgSection}}>
                      {['Nom','Catégorie','Tier','Statut','Note','Actions'].map(h =>
                        <th key={h} style={{color:colors.primary}}>{h}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(s => (
                      <tr key={s.id} style={{borderBottom:`1px solid rgba(74,14,23,0.06)`}}>
                        <td style={{fontWeight:600, color:colors.primary}}>{s.name}</td>
                        <td style={{color:colors.textMuted}}>{s.category}</td>
                        <td><span style={tierStyle(s.tier)}>{s.tier}</span></td>
                        <td style={{color:colors.textMuted}}>
                          <span style={{
                            display:'inline-block', width:8, height:8, borderRadius:'50%', marginRight:6,
                            background: s.is_listed ? '#22c55e' : '#ef4444',
                          }} />
                          {s.is_listed ? 'Actif' : 'Masqué'}
                        </td>
                        <td style={{color:colors.accent}}>★ {Number(s.rating||0).toFixed(1)}</td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-sm btn-edit" onClick={() => openEdit(s)}>Éditer</button>
                            <button className="btn-sm btn-delete" onClick={() => deleteSalon(s.id)}>Suppr.</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 &&
                  <div className="empty-state" style={{color:colors.textMuted}}><span className="emoji">💅</span>Aucun salon</div>}
              </div>
            }
          </>
        )}

        {tab === 'reviews' && (
          <div style={{overflowX:'auto'}}>
            <div style={{display:'flex',justifyContent:'flex-end',marginBottom:14}}>
              <button onClick={() => { setReviewForm(EMPTY_REVIEW_FORM); setModal('add-review') }} style={{
                padding:'10px 20px', borderRadius:'var(--radius-sm)',
                background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
                color:colors.white, border:'none', fontWeight:700,
                cursor:'pointer', fontFamily:'inherit',
              }}>+ Ajouter un avis</button>
            </div>
            <table className="admin-table">
              <thead>
                <tr style={{background:colors.bgSection}}>
                  {['Salon','Auteur','Note','Commentaire','Statut','Actions'].map(h =>
                    <th key={h} style={{color:colors.primary}}>{h}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {reviews.map(rv => (
                  <tr key={rv.id} style={{borderBottom:`1px solid rgba(74,14,23,0.06)`}}>
                    <td style={{fontWeight:600,color:colors.primary}}>{rv.salons?.name || '—'}</td>
                    <td style={{color:colors.textMuted}}>{rv.author_name}</td>
                    <td style={{color:colors.accent}}>{'★'.repeat(rv.rating)}</td>
                    <td style={{color:colors.textMuted,maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{rv.comment}</td>
                    <td>
                      <span style={{
                        padding:'2px 8px', borderRadius:6, fontSize:'.72rem', fontWeight:700,
                        background: rv.status==='approved' ? 'rgba(34,197,94,0.1)' : rv.status==='pending' ? 'rgba(212,175,55,0.1)' : 'rgba(239,68,68,0.1)',
                        color: rv.status==='approved' ? '#22c55e' : rv.status==='pending' ? colors.accent : '#ef4444',
                      }}>{rv.status}</span>
                    </td>
                    <td>
                      {rv.status === 'pending' && (
                        <div className="action-btns">
                          <button className="btn-sm btn-approve" onClick={() => moderateReview(rv.id, 'approved')}>Approuver</button>
                          <button className="btn-sm btn-reject" onClick={() => moderateReview(rv.id, 'rejected')}>Rejeter</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reviews.length === 0 &&
              <div className="empty-state" style={{color:colors.textMuted}}><span className="emoji">💬</span>Aucun avis</div>}
          </div>
        )}
      </div>

      {/* MODAL */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal" style={{background:colors.white, border:`1px solid rgba(74,14,23,0.1)`}}>
            <div className="modal-title" style={{color:colors.primary}}>
              {modal === 'add' ? 'Ajouter un salon' : 'Modifier le salon'}
            </div>
            {modal === 'add' && (
              <div style={{
                background:'rgba(212,175,55,0.06)', border:'1px solid rgba(212,175,55,0.22)',
                borderRadius:10, padding:16, marginBottom:8,
              }}>
                <div style={{fontSize:'.72rem', fontWeight:800, letterSpacing:'.1em', textTransform:'uppercase', color:colors.accent, marginBottom:10}}>
                  📍 Importer depuis Google Maps
                </div>
                <div style={{display:'flex', gap:8}}>
                  <input
                    className="form-input"
                    placeholder="Coller l'URL Google Maps…"
                    value={mapsUrl}
                    onChange={e => setMapsUrl(e.target.value)}
                    style={{flex:1, fontSize:'.85rem', border:`1.5px solid rgba(74,14,23,0.15)`, color:colors.primary}}
                  />
                  <button onClick={handleMapsImport} style={{
                    padding:'10px 14px', borderRadius:'var(--radius-sm)',
                    background:`linear-gradient(135deg, ${colors.accent}, #B45309)`,
                    color:'#000', border:'none', fontWeight:800, cursor:'pointer',
                    fontFamily:'inherit', whiteSpace:'nowrap', fontSize:'.85rem',
                  }}>Extraire</button>
                </div>
                {mapsExtracted?.image_url && (
                  <div style={{marginTop:12, display:'flex', alignItems:'center', gap:12}}>
                    <img src={mapsExtracted.image_url} alt="aperçu"
                      style={{width:100, height:72, objectFit:'cover', borderRadius:8, flexShrink:0}} />
                    <div style={{fontSize:'.8rem', color:colors.textMuted, lineHeight:1.5}}>
                      ✅ Photo extraite<br />
                      {mapsExtracted.name && (
                        <span style={{color:colors.primary, fontWeight:600}}>📝 {mapsExtracted.name}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div style={{display:'grid',gap:12}}>
              {[
                ['name','Nom *','text'],
                ['address','Adresse','text'],
                ['phone','Téléphone','text'],
                ['whatsapp_number','Numéro WhatsApp','text'],
                ['instagram','Instagram','text'],
                ['image_url','URL Image','text'],
                ['description','Description','textarea'],
              ].map(([key,label,type]) => (
                <div key={key} className="form-group" style={{margin:0}}>
                  <label className="form-label" style={{color:colors.textMuted}}>{label}</label>
                  {type === 'textarea'
                    ? <textarea className="form-input form-textarea" style={{minHeight:60,border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                        value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:e.target.value}))} />
                    : <input className="form-input" type="text" style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                        value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:e.target.value}))} />
                  }
                </div>
              ))}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group" style={{margin:0}}>
                  <label className="form-label" style={{color:colors.textMuted}}>Note Google (ex: 4.8)</label>
                  <input className="form-input" type="number" min="0" max="5" step="0.1"
                    style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                    value={form.rating} onChange={e => setForm(f=>({...f,rating:e.target.value}))} />
                </div>
                <div className="form-group" style={{margin:0}}>
                  <label className="form-label" style={{color:colors.textMuted}}>Nb avis Google</label>
                  <input className="form-input" type="number" min="0" step="1"
                    style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                    value={form.review_count} onChange={e => setForm(f=>({...f,review_count:e.target.value}))} />
                </div>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label" style={{color:colors.textMuted}}>Catégorie</label>
                <select className="form-input" style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                  value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label" style={{color:colors.textMuted}}>Tier</label>
                <select className="form-input" style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                  value={form.tier} onChange={e => setForm(f=>({...f,tier:e.target.value}))}>
                  {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <label style={{display:'flex',alignItems:'center',gap:10,cursor:'pointer',fontSize:'.88rem',color:colors.textMuted}}>
                <input type="checkbox" checked={!!form.is_listed} onChange={e => setForm(f=>({...f,is_listed:e.target.checked}))} />
                Visible sur le site
              </label>
            </div>
            <div className="modal-footer">
              <button onClick={() => setModal(null)} style={{
                padding:'10px 20px', borderRadius:'var(--radius-sm)',
                background:'transparent', border:`1.5px solid rgba(74,14,23,0.2)`,
                color:colors.textMuted, cursor:'pointer', fontFamily:'inherit',
              }}>Annuler</button>
              <button onClick={saveSalon} style={{
                padding:'10px 20px', borderRadius:'var(--radius-sm)',
                background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
                color:colors.white, border:'none', fontWeight:700,
                cursor:'pointer', fontFamily:'inherit',
              }}>{modal === 'add' ? 'Ajouter' : 'Enregistrer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL — AJOUTER UN AVIS */}
      {modal === 'add-review' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal" style={{background:colors.white, border:`1px solid rgba(74,14,23,0.1)`}}>
            <div className="modal-title" style={{color:colors.primary}}>Ajouter un avis</div>
            <div style={{display:'grid',gap:12}}>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label" style={{color:colors.textMuted}}>Salon *</label>
                <select className="form-input" style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                  value={reviewForm.salon_id} onChange={e => setReviewForm(f=>({...f,salon_id:e.target.value}))}>
                  <option value="">— Choisir un salon —</option>
                  {salons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label" style={{color:colors.textMuted}}>Auteur *</label>
                <input className="form-input" type="text" style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                  value={reviewForm.author_name} onChange={e => setReviewForm(f=>({...f,author_name:e.target.value}))}
                  placeholder="Nom de la personne (Google Maps)" />
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label" style={{color:colors.textMuted}}>Note</label>
                <select className="form-input" style={{border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                  value={reviewForm.rating} onChange={e => setReviewForm(f=>({...f,rating:e.target.value}))}>
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
                </select>
              </div>
              <div className="form-group" style={{margin:0}}>
                <label className="form-label" style={{color:colors.textMuted}}>Commentaire *</label>
                <textarea className="form-input form-textarea" style={{minHeight:90,border:`1.5px solid rgba(74,14,23,0.15)`,color:colors.primary}}
                  value={reviewForm.comment} onChange={e => setReviewForm(f=>({...f,comment:e.target.value}))}
                  placeholder="Coller le texte de l'avis Google Maps…" />
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setModal(null)} style={{
                padding:'10px 20px', borderRadius:'var(--radius-sm)',
                background:'transparent', border:`1.5px solid rgba(74,14,23,0.2)`,
                color:colors.textMuted, cursor:'pointer', fontFamily:'inherit',
              }}>Annuler</button>
              <button onClick={saveReview} style={{
                padding:'10px 20px', borderRadius:'var(--radius-sm)',
                background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
                color:colors.white, border:'none', fontWeight:700,
                cursor:'pointer', fontFamily:'inherit',
              }}>Ajouter</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type}`} style={{
          background: toast.type === 'success' ? colors.primary : '#dc2626',
          color:colors.white,
        }}>{toast.msg}</div>
      )}
    </div>
  )
}

export default function AdminPanel() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session && ADMIN_EMAILS.includes(session.user?.email) ? session : null)
      setChecking(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session && ADMIN_EMAILS.includes(session.user?.email) ? session : null)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (checking) return null
  if (!session) return <AdminLogin onLogin={() => {}} />
  return <AdminPanelInner />
}
