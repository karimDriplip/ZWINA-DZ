import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import Navbar from '../components/Navbar.jsx'
import WhatsAppButton from '../components/WhatsAppButton.jsx'
import MapModal from '../components/MapModal.jsx'
import { Stars, StarSelect } from '../components/StarRating.jsx'
import { supabase } from '../lib/supabase.js'

export default function RestaurantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [restaurant, setRestaurant] = useState(null)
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
        const { data: r } = await supabase.from('restaurants').select('*').eq('id', id).single()
        const { data: rv } = await supabase.from('reviews').select('*').eq('restaurant_id', id).eq('status', 'approved').order('created_at', { ascending: false }).limit(20)
        setRestaurant(r)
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
      restaurant_id: id,
      author_name: form.author_name,
      rating: form.rating,
      comment: form.comment,
      status: 'pending',
    })
    setSubmitting(false)
    if (error) { showToast('Erreur lors de l\'envoi', 'error'); return }
    setForm({ author_name: '', rating: 5, comment: '' })
    showToast('Avis envoyé ! Il sera publié après validation.')
  }

  const tier = (restaurant?.tier || 'free').toLowerCase()

  if (loading) return (
    <>
      <Navbar />
      <div className="loading" style={{minHeight:'100vh'}}><div className="spinner" />Chargement…</div>
    </>
  )

  if (!restaurant) return (
    <>
      <Navbar />
      <div className="empty-state" style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
        <span className="emoji">🍽️</span>
        Restaurant introuvable
        <button className="btn-gold" style={{marginTop:16}} onClick={() => navigate('/')}>Retour à l'accueil</button>
      </div>
    </>
  )

  const avgRating = Number(restaurant.rating || 0)

  return (
    <div className="page-enter">
      <Navbar />

      {/* HERO IMAGE */}
      <div className="detail-hero">
        {restaurant.image_url
          ? <img src={restaurant.image_url} alt={restaurant.name} className="detail-hero-img" />
          : <div className="detail-hero-placeholder">🍽️</div>
        }
        <div className="detail-hero-overlay" />
        <button className="detail-hero-back" onClick={() => navigate(-1)}>← Retour</button>
        {['gold','silver','bronze'].includes(tier) && (
          <div className="detail-hero-tier">
            <span style={{
              background:'rgba(0,0,0,0.5)', backdropFilter:'blur(8px)',
              borderRadius:8, padding:'4px 8px', fontSize:'1rem',
            }}>💛</span>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="detail-content">
        {/* GALERIE PHOTOS */}
        {(() => {
          const allPhotos = [restaurant.image_url, ...(restaurant.photos||[])].filter(Boolean)
          if (allPhotos.length < 2) return null
          return (
            <div style={{marginBottom:32}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
                <span style={{fontSize:'1.2rem'}}>📸</span>
                <h3 style={{fontFamily:'Bebas Neue',fontSize:'1.6rem',letterSpacing:'.06em'}}>
                  Galerie <span style={{color:'var(--gold)'}}>Photos</span>
                </h3>
                <span style={{fontSize:'.78rem',color:'var(--text-muted)',marginLeft:4}}>
                  {allPhotos.length} photos
                </span>
              </div>
              <div style={{
                display:'grid',
                gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))',
                gap:8,
              }}>
                {allPhotos.map((url,i) => (
                  <div
                    key={i}
                    onClick={() => setLightbox({photos: allPhotos, index: i})}
                    style={{
                      position:'relative', aspectRatio:'1',
                      borderRadius:12, overflow:'hidden',
                      cursor:'pointer', background:'var(--surface)',
                      border:'1px solid var(--border)',
                      transition:'transform .2s, border-color .2s',
                    }}
                    onMouseOver={e=>{e.currentTarget.style.transform='scale(1.03)';e.currentTarget.style.borderColor='var(--gold)'}}
                    onMouseOut={e=>{e.currentTarget.style.transform='scale(1)';e.currentTarget.style.borderColor='var(--border)'}}
                  >
                    <img src={url} alt={`${restaurant.name} ${i+1}`}
                      style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}} />
                    {i===0 && (
                      <span style={{
                        position:'absolute',bottom:6,left:6,
                        background:'rgba(0,0,0,0.6)',backdropFilter:'blur(4px)',
                        borderRadius:6,padding:'2px 7px',
                        fontSize:'.6rem',fontWeight:700,color:'#F59E0B',letterSpacing:'.08em',
                      }}>PRINCIPALE</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })()}

        {/* LIGHTBOX */}
        {lightbox && createPortal(
          <div
            style={{
              position:'fixed',inset:0,zIndex:9999,
              background:'rgba(0,0,0,0.95)',
              display:'flex',alignItems:'center',justifyContent:'center',
              flexDirection:'column',
            }}
            onClick={() => setLightbox(null)}
          >
            <button onClick={() => setLightbox(null)} style={{
              position:'absolute',top:20,right:20,
              background:'rgba(255,255,255,0.1)',border:'none',
              color:'#fff',fontSize:'1.5rem',width:40,height:40,
              borderRadius:'50%',cursor:'pointer',fontFamily:'inherit',
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>×</button>

            <div style={{position:'relative',maxWidth:'90vw',maxHeight:'80vh',display:'flex',alignItems:'center',gap:16}} onClick={e=>e.stopPropagation()}>
              {/* Prev */}
              {lightbox.index > 0 && (
                <button onClick={()=>setLightbox(l=>({...l,index:l.index-1}))} style={{
                  background:'rgba(255,255,255,0.1)',border:'none',color:'#fff',
                  fontSize:'1.5rem',width:44,height:44,borderRadius:'50%',
                  cursor:'pointer',flexShrink:0,
                }}>‹</button>
              )}

              <img
                src={lightbox.photos[lightbox.index]}
                alt=""
                style={{maxWidth:'80vw',maxHeight:'75vh',objectFit:'contain',borderRadius:12}}
              />

              {/* Next */}
              {lightbox.index < lightbox.photos.length - 1 && (
                <button onClick={()=>setLightbox(l=>({...l,index:l.index+1}))} style={{
                  background:'rgba(255,255,255,0.1)',border:'none',color:'#fff',
                  fontSize:'1.5rem',width:44,height:44,borderRadius:'50%',
                  cursor:'pointer',flexShrink:0,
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
          <h1 className="detail-name">{restaurant.name}</h1>
          <div className="detail-info-row">
            <div className="detail-info-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
              <button
                onClick={() => setMapOpen(true)}
                style={{
                  color:'var(--text-muted)', background:'none', border:'none',
                  borderBottom:'1px dashed rgba(245,158,11,0.4)',
                  cursor:'pointer', fontFamily:'inherit', fontSize:'inherit', padding:0,
                  transition:'color .2s', textAlign:'left',
                }}
                onMouseOver={e => e.currentTarget.style.color='#F59E0B'}
                onMouseOut={e => e.currentTarget.style.color='var(--text-muted)'}
              >
                {restaurant.address || 'Alger'} 📍
              </button>
            </div>
            {restaurant.phone && (
              <div className="detail-info-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                {restaurant.phone}
              </div>
            )}
            <div className="detail-info-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 5h18M3 12h18M3 19h18"/></svg>
              {restaurant.category}
            </div>
          </div>

          {/* RATING */}
          <div className="detail-rating-big">
            <div className="detail-rating-num">{avgRating.toFixed(1)}</div>
            <div>
              <div className="detail-stars">
                {[1,2,3,4,5].map(i => (
                  <span key={i} className="detail-star" style={{color: i <= Math.round(avgRating) ? '#F59E0B' : '#333'}}>★</span>
                ))}
              </div>
              <div className="detail-reviews-count">{reviews.length} avis</div>
            </div>
          </div>

          {/* MAIN CTA */}
          <WhatsAppButton
            number={restaurant.whatsapp_number}
            name={restaurant.name}
            className="detail-wa-btn"
            label="Contacter sur WhatsApp"
          />

          {restaurant.description && (
            <div className="detail-desc">{restaurant.description}</div>
          )}
        </div>

        <div className="detail-divider" />

        {/* REVIEWS */}
        <div className="reviews-section">
          <h2 className="reviews-title">Avis clients ({reviews.length})</h2>
          {reviews.length === 0
            ? <div className="empty-state" style={{padding:'32px 0'}}><span className="emoji">💬</span>Soyez le premier à laisser un avis !</div>
            : reviews.map(rv => (
              <div key={rv.id} className="review-card">
                <div className="review-header">
                  <span className="review-author">{rv.author_name}</span>
                  <div className="review-stars">
                    {[1,2,3,4,5].map(i => <span key={i} style={{color: i <= rv.rating ? '#F59E0B' : '#333'}}>★</span>)}
                  </div>
                </div>
                <div className="review-comment">{rv.comment}</div>
              </div>
            ))
          }
        </div>

        <div className="detail-divider" />

        {/* ADD REVIEW */}
        <form className="review-form" onSubmit={submitReview}>
          <div className="form-title">Laisser un avis</div>
          <div className="form-group">
            <label className="form-label">Votre nom</label>
            <input
              className="form-input"
              type="text"
              placeholder="Karim M."
              value={form.author_name}
              onChange={e => setForm(f => ({...f, author_name: e.target.value}))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Note</label>
            <StarSelect value={form.rating} onChange={v => setForm(f => ({...f, rating: v}))} />
          </div>
          <div className="form-group">
            <label className="form-label">Commentaire</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Décrivez votre expérience…"
              value={form.comment}
              onChange={e => setForm(f => ({...f, comment: e.target.value}))}
              required
            />
          </div>
          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Envoi…' : 'Envoyer mon avis'}
          </button>
        </form>
      </div>

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
      {mapOpen && <MapModal restaurant={restaurant} onClose={() => setMapOpen(false)} />}
    </div>
  )
}
