import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import Navbar from '../components/Navbar.jsx'
import WhatsAppButton from '../components/WhatsAppButton.jsx'
import MapModal from '../components/MapModal.jsx'
import { Stars, StarSelect } from '../components/StarRating.jsx'
import { supabase } from '../lib/supabase.js'
import { APP_CONFIG } from '../config.js'

const { colors } = APP_CONFIG

const CAT_IMG = {
  coiffure: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80',
  hammam:   'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80',
  spa:      'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&q=80',
  onglerie: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80',
  institut: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80',
  default:  'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80',
}

function getImg(salon) {
  if (salon?.image_url) return salon.image_url
  return CAT_IMG[(salon?.category||'').toLowerCase()] || CAT_IMG.default
}

export default function SalonDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [salon, setSalon] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [mapOpen, setMapOpen] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [form, setForm] = useState({ author_name: '', rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const { data: s } = await supabase.from('salons').select('*').eq('id', id).single()
        const { data: rv } = await supabase.from('reviews').select('*')
          .eq('salon_id', id).eq('status', 'approved')
          .order('created_at', { ascending: false }).limit(20)
        setSalon(s)
        setReviews(rv || [])
      } catch (e) {
        console.error(e)
      }
      setLoading(false)
    }
    load()
  }, [id])

  async function submitReview(e) {
    e.preventDefault()
    if (!form.author_name || !form.comment) return
    setSubmitting(true)
    const { error } = await supabase.from('reviews').insert({
      salon_id: id,
      author_name: form.author_name,
      rating: form.rating,
      comment: form.comment,
      status: 'approved',
    })
    setSubmitting(false)
    if (error) { showToast('Erreur lors de l\'envoi', 'error'); return }
    setForm({ author_name: '', rating: 5, comment: '' })
    showToast('Avis publié ! Merci.')
    // Reload reviews
    const { data: rv } = await supabase.from('reviews').select('*')
      .eq('salon_id', id).eq('status', 'approved')
      .order('created_at', { ascending: false }).limit(20)
    setReviews(rv || [])
  }

  const tier = (salon?.tier || 'free').toLowerCase()

  if (loading) return (
    <>
      <Navbar />
      <div className="loading" style={{minHeight:'100vh'}}><div className="spinner" />Chargement…</div>
    </>
  )

  if (!salon) return (
    <>
      <Navbar />
      <div className="empty-state" style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
        <span className="emoji">💆</span>
        Salon introuvable
        <button onClick={() => navigate('/')} style={{
          marginTop:16, padding:'12px 28px', borderRadius:'var(--radius-sm)',
          background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
          color:colors.white, border:'none', fontWeight:700,
          cursor:'pointer', fontFamily:'inherit',
        }}>Retour à l'accueil</button>
      </div>
    </>
  )

  const avgRating = Number(salon.rating || 0)
  const allPhotos = [salon.image_url, ...(salon.photos||[])].filter(Boolean)

  return (
    <div className="page-enter" style={{background:colors.bgMain}}>
      <Navbar />

      {/* HERO IMAGE */}
      <div className="detail-hero">
        <img
          src={getImg(salon)}
          alt={salon.name}
          className="detail-hero-img"
          onError={e => { e.target.src = CAT_IMG.default }}
        />
        <div className="detail-hero-overlay" style={{
          background:`linear-gradient(to top, rgba(74,14,23,0.9) 0%, rgba(74,14,23,0.3) 60%, transparent 100%)`,
        }} />
        <button className="detail-hero-back" onClick={() => navigate(-1)} style={{
          color:colors.white, background:'rgba(74,14,23,0.5)',
          border:`1px solid rgba(255,255,255,0.2)`,
        }}>← Retour</button>
        {['gold','silver','bronze'].includes(tier) && (
          <div className="detail-hero-tier">
            <span style={{
              background:'rgba(74,14,23,0.6)', backdropFilter:'blur(8px)',
              borderRadius:8, padding:'4px 8px', fontSize:'1rem',
            }}>✨</span>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="detail-content" style={{background:colors.bgMain}}>

        {/* GALERIE PHOTOS */}
        {allPhotos.length >= 2 && (
          <div style={{marginBottom:32}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
              <span style={{fontSize:'1.2rem'}}>📸</span>
              <h3 style={{fontFamily:'Bebas Neue',fontSize:'1.6rem',letterSpacing:'.06em',color:colors.primary}}>
                Galerie <span style={{color:colors.accent}}>Photos</span>
              </h3>
              <span style={{fontSize:'.78rem',color:colors.textMuted,marginLeft:4}}>{allPhotos.length} photos</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))',gap:8}}>
              {allPhotos.map((url,i) => (
                <div
                  key={i}
                  onClick={() => setLightbox({photos: allPhotos, index: i})}
                  style={{
                    position:'relative', aspectRatio:'1',
                    borderRadius:12, overflow:'hidden', cursor:'pointer',
                    background:colors.bgSection,
                    border:`1px solid rgba(74,14,23,0.1)`,
                    transition:'transform .2s, border-color .2s',
                  }}
                  onMouseOver={e=>{e.currentTarget.style.transform='scale(1.03)';e.currentTarget.style.borderColor=colors.accent}}
                  onMouseOut={e=>{e.currentTarget.style.transform='scale(1)';e.currentTarget.style.borderColor='rgba(74,14,23,0.1)'}}
                >
                  <img src={url} alt={`${salon.name} ${i+1}`}
                    style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}} />
                  {i===0 && (
                    <span style={{
                      position:'absolute',bottom:6,left:6,
                      background:'rgba(74,14,23,0.7)',backdropFilter:'blur(4px)',
                      borderRadius:6,padding:'2px 7px',
                      fontSize:'.6rem',fontWeight:700,color:colors.accent,letterSpacing:'.08em',
                    }}>PRINCIPALE</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LIGHTBOX */}
        {lightbox && createPortal(
          <div
            style={{position:'fixed',inset:0,zIndex:9999,background:'rgba(0,0,0,0.95)',
              display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}
            onClick={() => setLightbox(null)}
          >
            <button onClick={() => setLightbox(null)} style={{
              position:'absolute',top:20,right:20,
              background:'rgba(255,255,255,0.1)',border:'none',
              color:'#fff',fontSize:'1.5rem',width:40,height:40,
              borderRadius:'50%',cursor:'pointer',
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>×</button>
            <div style={{maxWidth:'90vw',maxHeight:'80vh',display:'flex',alignItems:'center',gap:16}}
              onClick={e=>e.stopPropagation()}>
              {lightbox.index > 0 && (
                <button onClick={()=>setLightbox(l=>({...l,index:l.index-1}))} style={{
                  background:'rgba(255,255,255,0.1)',border:'none',color:'#fff',
                  fontSize:'1.5rem',width:44,height:44,borderRadius:'50%',cursor:'pointer',flexShrink:0,
                }}>‹</button>
              )}
              <img src={lightbox.photos[lightbox.index]} alt=""
                style={{maxWidth:'80vw',maxHeight:'75vh',objectFit:'contain',borderRadius:12}} />
              {lightbox.index < lightbox.photos.length - 1 && (
                <button onClick={()=>setLightbox(l=>({...l,index:l.index+1}))} style={{
                  background:'rgba(255,255,255,0.1)',border:'none',color:'#fff',
                  fontSize:'1.5rem',width:44,height:44,borderRadius:'50%',cursor:'pointer',flexShrink:0,
                }}>›</button>
              )}
            </div>
            <div style={{color:'rgba(255,255,255,0.4)',fontSize:'.82rem',marginTop:16}}>
              {lightbox.index+1} / {lightbox.photos.length}
            </div>
          </div>,
          document.body
        )}

        <div className="detail-header">
          <h1 className="detail-name" style={{color:colors.primary}}>{salon.name}</h1>
          <div className="detail-info-row">
            {salon.address && (
              <div className="detail-info-item" style={{color:colors.textMuted}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
                <button onClick={() => setMapOpen(true)} style={{
                  color:colors.textMuted, background:'none', border:'none',
                  borderBottom:`1px dashed rgba(212,175,55,0.4)`,
                  cursor:'pointer', fontFamily:'inherit', fontSize:'inherit', padding:0,
                }}>
                  {salon.address} 📍
                </button>
              </div>
            )}
            {salon.phone && (
              <div className="detail-info-item" style={{color:colors.textMuted}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                {salon.phone}
              </div>
            )}
            <div className="detail-info-item" style={{color:colors.textMuted}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 5h18M3 12h18M3 19h18"/></svg>
              {salon.category}
            </div>
          </div>

          {/* RATING */}
          <div className="detail-rating-big">
            <div className="detail-rating-num" style={{color:colors.primary}}>{avgRating.toFixed(1)}</div>
            <div>
              <div className="detail-stars">
                {[1,2,3,4,5].map(i => (
                  <span key={i} className="detail-star"
                    style={{color: i <= Math.round(avgRating) ? colors.accent : 'rgba(74,14,23,0.15)'}}>★</span>
                ))}
              </div>
              <div className="detail-reviews-count" style={{color:colors.textMuted}}>{Number(salon.review_count || 0)} avis Google</div>
            </div>
          </div>

          {/* CTA */}
          <WhatsAppButton
            number={salon.whatsapp_number}
            name={salon.name}
            className="detail-wa-btn"
            label="Contacter sur WhatsApp"
          />

          {salon.description && (
            <div className="detail-desc" style={{color:colors.textMuted, background:colors.bgSection,
              border:`1px solid rgba(74,14,23,0.08)`, borderRadius:12, padding:'16px 20px', marginTop:16}}>
              {salon.description}
            </div>
          )}
        </div>

        <div className="detail-divider" style={{background:`rgba(74,14,23,0.08)`}} />

        {/* REVIEWS */}
        <div className="reviews-section">
          <h2 className="reviews-title" style={{color:colors.primary}}>Avis mis en avant</h2>
          {reviews.length === 0
            ? <div className="empty-state" style={{padding:'32px 0', color:colors.textMuted}}>
                <span className="emoji">💬</span>Soyez la première à laisser un avis !
              </div>
            : reviews.map(rv => (
              <div key={rv.id} className="review-card" style={{
                background:colors.white, border:`1px solid rgba(74,14,23,0.08)`,
                borderRadius:12, padding:'16px', marginBottom:12,
              }}>
                <div className="review-header">
                  <span className="review-author" style={{color:colors.primary}}>{rv.author_name}</span>
                  <div className="review-stars">
                    {[1,2,3,4,5].map(i => <span key={i}
                      style={{color: i <= rv.rating ? colors.accent : 'rgba(74,14,23,0.15)'}}>★</span>)}
                  </div>
                </div>
                <div className="review-comment" style={{color:colors.textMuted}}>{rv.comment}</div>
              </div>
            ))
          }
        </div>

        <div className="detail-divider" style={{background:`rgba(74,14,23,0.08)`}} />

        {/* ADD REVIEW */}
        <form className="review-form" onSubmit={submitReview} style={{background:colors.bgSection, borderRadius:16, padding:'24px'}}>
          <div className="form-title" style={{color:colors.primary}}>Laisser un avis</div>
          <div className="form-group">
            <label className="form-label" style={{color:colors.textMuted}}>Votre nom</label>
            <input className="form-input" type="text" placeholder="Amira K."
              value={form.author_name}
              onChange={e => setForm(f => ({...f, author_name: e.target.value}))}
              required
              style={{border:`1.5px solid rgba(74,14,23,0.15)`, color:colors.primary, background:colors.white}}
            />
          </div>
          <div className="form-group">
            <label className="form-label" style={{color:colors.textMuted}}>Note</label>
            <StarSelect value={form.rating} onChange={v => setForm(f => ({...f, rating: v}))} />
          </div>
          <div className="form-group">
            <label className="form-label" style={{color:colors.textMuted}}>Commentaire</label>
            <textarea className="form-input form-textarea"
              placeholder="Décrivez votre expérience…"
              value={form.comment}
              onChange={e => setForm(f => ({...f, comment: e.target.value}))}
              required
              style={{border:`1.5px solid rgba(74,14,23,0.15)`, color:colors.primary, background:colors.white}}
            />
          </div>
          <button type="submit" disabled={submitting} style={{
            width:'100%', padding:'14px', border:'none',
            background:`linear-gradient(135deg, ${colors.primary}, #6b1525)`,
            color:colors.white, fontWeight:700, fontSize:'1rem',
            borderRadius:'var(--radius-sm)', cursor:'pointer', fontFamily:'inherit',
            opacity: submitting ? .6 : 1,
          }}>
            {submitting ? 'Envoi…' : 'Envoyer mon avis'}
          </button>
        </form>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`} style={{
          background: toast.type === 'success' ? colors.primary : '#c0392b',
          color: colors.white,
        }}>{toast.msg}</div>
      )}
      {mapOpen && <MapModal restaurant={salon} onClose={() => setMapOpen(false)} />}
    </div>
  )
}
