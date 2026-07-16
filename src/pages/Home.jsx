import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  motion, useScroll, useTransform, useSpring,
  AnimatePresence, stagger, useInView,
} from 'framer-motion'
import Navbar from '../components/Navbar.jsx'
import SalonCard from '../components/SalonCard.jsx'
import WhatsAppButton from '../components/WhatsAppButton.jsx'
import MapModal from '../components/MapModal.jsx'
import { supabase } from '../lib/supabase.js'
import { APP_CONFIG } from '../config.js'
import beautyPhoto1 from '../assets/beauty-1.webp'
import beautyPhoto2 from '../assets/beauty-2.webp'
import beautyPhoto3 from '../assets/beauty-3.webp'
import beautyPhoto4 from '../assets/beauty-4.webp'
import beautyPhoto5 from '../assets/beauty-5.webp'

const BEAUTY_PHOTOS = [beautyPhoto1, beautyPhoto2, beautyPhoto3, beautyPhoto4, beautyPhoto5]

const { colors, categories: CATEGORIES, labels } = APP_CONFIG

// ── Placeholder élégant par catégorie (pas d'Unsplash) ──────────────────────
const CAT_GRADIENT = {
  coiffure: 'linear-gradient(135deg,#C96E8F,#8B2252)',
  hammam:   'linear-gradient(135deg,#C4956A,#7A4A2A)',
  spa:      'linear-gradient(135deg,#7EB8C4,#2E7A8C)',
  onglerie: 'linear-gradient(135deg,#D4A0B5,#8B3A6A)',
  maquillage:'linear-gradient(135deg,#D4607A,#8B1A30)',
  épilation: 'linear-gradient(135deg,#E5A9A9,#B05A6A)',
  epilation: 'linear-gradient(135deg,#E5A9A9,#B05A6A)',
  massage:  'linear-gradient(135deg,#A89CC8,#5A3E88)',
  institut: 'linear-gradient(135deg,#C4A882,#7A5A32)',
  barbier:  'linear-gradient(135deg,#8EC4A8,#2E7A5A)',
  sourcils: 'linear-gradient(135deg,#D4A0A0,#8B3030)',
  default:  'linear-gradient(135deg,#C96E8F,#4A0E17)',
}

const CAT_EMOJI = {
  coiffure:'✂️', hammam:'♨️', spa:'🧖', onglerie:'💅',
  maquillage:'💄', épilation:'🌸', epilation:'🌸',
  massage:'🤲', institut:'🏛️', barbier:'🪒', sourcils:'👁️',
}

function getSalonImg(salon) {
  if (salon.image_url) return salon.image_url
  return null
}

function SalonPlaceholder({ salon, style = {} }) {
  const grad = CAT_GRADIENT[(salon.category||'').toLowerCase()] || CAT_GRADIENT.default
  const emoji = CAT_EMOJI[(salon.category||'').toLowerCase()] || '💆'
  return (
    <div style={{
      width:'100%', height:'100%',
      background: grad,
      display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center', gap:8,
      ...style,
    }}>
      <span style={{fontSize:'2.8rem', lineHeight:1}}>{emoji}</span>
      <span style={{
        fontFamily:'Bebas Neue', fontSize:'.7rem', letterSpacing:'.18em',
        color:'rgba(255,255,255,0.7)', textTransform:'uppercase',
      }}>{salon.category}</span>
    </div>
  )
}

// ── Stagger animation variants ───────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: (i = 0) => ({
    opacity: 1, scale: 1,
    transition: { delay: i * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  }),
}

// ── Hook: section in-view ────────────────────────────────────────────────────
function useSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return [ref, inView]
}

// ── HeroParallax (inspiré 21st.dev / Aceternity) ─────────────────────────────
function HeroParallax({ salons, onCardClick }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const spring = { stiffness: 280, damping: 32, bounce: 0 }

  const translateX         = useSpring(useTransform(scrollYProgress, [0,1], [0,  900]), spring)
  const translateXReverse  = useSpring(useTransform(scrollYProgress, [0,1], [0, -900]), spring)
  const rotateX            = useSpring(useTransform(scrollYProgress, [0,0.22], [14, 0]), spring)
  const opacity            = useSpring(useTransform(scrollYProgress, [0,0.22], [0.15, 1]), spring)
  const rotateZ            = useSpring(useTransform(scrollYProgress, [0,0.22], [18, 0]), spring)
  const translateY         = useSpring(useTransform(scrollYProgress, [0,0.22], [-680, 500]), spring)

  // Répartir les salons en 3 rangées
  const row1 = salons.slice(0, 5)
  const row2 = salons.slice(5, 10)
  const row3 = salons.slice(10, 15)

  return (
    <div ref={ref} style={{
      height:'300vh', overflow:'hidden', position:'relative',
      display:'flex', flexDirection:'column',
      perspective:'1200px',
    }}>
      {/* HEADER HERO ── */}
      <div style={{
        position:'sticky', top:0, zIndex:10,
        padding:'clamp(60px,10vh,120px) 24px 40px',
        maxWidth:900, margin:'0 auto', width:'100%',
        pointerEvents:'none',
      }}>
        {/* Fond dégradé derrière le texte pour lisibilité — gauche opaque, droite transparente */}
        <div style={{
          position:'absolute', inset:0,
          background:`linear-gradient(to right, rgba(247,232,232,0.88) 0%, rgba(247,232,232,0.72) 40%, rgba(247,232,232,0.2) 70%, rgba(247,232,232,0) 100%)`,
          pointerEvents:'none',
          zIndex:-1,
        }} />
        {/* Badge */}
        <motion.div
          initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}
          transition={{delay:0.1, duration:0.6}}
          style={{
            display:'inline-flex', alignItems:'center', gap:8,
            background:`rgba(74,14,23,0.08)`,
            border:`1px solid rgba(74,14,23,0.18)`,
            borderRadius:100, padding:'6px 18px', marginBottom:28,
            fontSize:'.72rem', fontWeight:800, letterSpacing:'.18em',
            textTransform:'uppercase', color:colors.primary,
            pointerEvents:'auto',
          }}>
          🌸 Alger · 100+ Salons
        </motion.div>


        {/* Titre */}
        <div style={{overflow:'hidden'}}>
          <motion.h1
            initial={{y:'100%', opacity:0}}
            animate={{y:0, opacity:1}}
            transition={{delay:0.2, duration:0.7, ease:[0.22,1,0.36,1]}}
            style={{
              fontFamily:'Bebas Neue',
              fontSize:'clamp(3.6rem, 11vw, 8.5rem)',
              letterSpacing:'.02em', lineHeight:.9,
              marginBottom:20, color:colors.primary,
            }}>
            {labels.heroTitle1}<br />
            <span style={{
              background:`linear-gradient(135deg, ${colors.accent} 20%, #c49b20 60%, ${colors.accent})`,
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
              backgroundClip:'text',
            }}>{labels.heroTitle2}</span>
          </motion.h1>
        </div>

        <motion.p
          initial={{opacity:0, y:16}} animate={{opacity:1, y:0}}
          transition={{delay:0.45, duration:0.6}}
          style={{
            fontSize:'clamp(.95rem, 2vw, 1.15rem)',
            color:colors.textMuted, lineHeight:1.7,
            maxWidth:560, marginBottom:36, fontWeight:400,
          }}>
          {labels.heroSub}
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{opacity:0, y:16}} animate={{opacity:1, y:0}}
          transition={{delay:0.6, duration:0.6}}
          style={{display:'flex', gap:40, flexWrap:'wrap', marginBottom:16}}>
          {labels.stats.map(([num, label]) => (
            <div key={label}>
              <div style={{fontFamily:'Bebas Neue', fontSize:'2rem', color:colors.accent, letterSpacing:'.06em'}}>{num}</div>
              <div style={{fontSize:'.7rem', color:colors.textMuted, textTransform:'uppercase', letterSpacing:'.14em'}}>{label}</div>
            </div>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{opacity:0}} animate={{opacity:1}}
          transition={{delay:1, duration:0.8}}
          style={{
            display:'flex', alignItems:'center', gap:10, marginTop:8,
            color:colors.textMuted, fontSize:'.75rem', letterSpacing:'.12em', textTransform:'uppercase',
          }}>
          <motion.div
            animate={{x:[0,8,0]}}
            transition={{repeat:Infinity, duration:1.6, ease:'easeInOut'}}
          >→</motion.div>
          Faites défiler pour explorer
        </motion.div>
      </div>

      {/* GRILLE PARALLAX ── */}
      <motion.div style={{ rotateX, rotateZ, translateY, opacity }}>
        {/* Rangée 1 */}
        <div style={{display:'flex', gap:20, marginBottom:20, paddingLeft:24, flexDirection:'row-reverse'}}>
          {row1.map((s, i) => (
            <ParallaxCard key={s.id} salon={s} photo={BEAUTY_PHOTOS[i % 5]} translate={translateX} onClick={() => onCardClick(s.id)} />
          ))}
        </div>
        {/* Rangée 2 */}
        <div style={{display:'flex', gap:20, marginBottom:20, paddingLeft:24}}>
          {row2.map((s, i) => (
            <ParallaxCard key={s.id} salon={s} photo={BEAUTY_PHOTOS[(i + 2) % 5]} translate={translateXReverse} onClick={() => onCardClick(s.id)} />
          ))}
        </div>
        {/* Rangée 3 */}
        {row3.length > 0 && (
          <div style={{display:'flex', gap:20, paddingLeft:24, flexDirection:'row-reverse'}}>
            {row3.map((s, i) => (
              <ParallaxCard key={s.id} salon={s} photo={BEAUTY_PHOTOS[(i + 4) % 5]} translate={translateX} onClick={() => onCardClick(s.id)} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}

function ParallaxCard({ salon, photo, translate, onClick }) {
  return (
    <motion.div
      style={{ x: translate, flexShrink: 0, width: 280, height: 380, position:'relative', cursor:'pointer', borderRadius:20, overflow:'hidden' }}
      whileHover={{ y: -12, scale: 1.03 }}
      transition={{ type:'spring', stiffness:400, damping:25 }}
      onClick={onClick}
    >
      {/* Photo beauté fournie */}
      <img src={photo} alt={salon.name}
        style={{width:'100%', height:'100%', objectFit:'cover', display:'block'}} />

      {/* Overlay dégradé */}
      <div style={{
        position:'absolute', inset:0,
        background:`linear-gradient(to top, rgba(74,14,23,0.92) 0%, rgba(74,14,23,0.3) 50%, transparent 80%)`,
      }} />

      {/* Info */}
      <div style={{position:'absolute', bottom:0, left:0, right:0, padding:'20px 16px'}}>
        <div style={{
          fontSize:'.65rem', fontWeight:800, letterSpacing:'.14em',
          textTransform:'uppercase', color:colors.accent, marginBottom:4,
        }}>{salon.category}</div>
        <div style={{
          fontFamily:'Bebas Neue', fontSize:'1.3rem', letterSpacing:'.04em',
          color:'#fff', lineHeight:1.1, marginBottom:6,
          display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden',
        }}>{salon.name}</div>
        <div style={{display:'flex', alignItems:'center', gap:6}}>
          <span style={{color:colors.accent, fontSize:'.8rem', fontWeight:700}}>
            ★ {Number(salon.rating||0).toFixed(1)}
          </span>
          {salon.address && (
            <span style={{color:'rgba(255,255,255,0.5)', fontSize:'.72rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
              · 📍 {salon.address}
            </span>
          )}
        </div>
      </div>

      {/* Hover glow border */}
      <motion.div
        initial={{opacity:0}} whileHover={{opacity:1}}
        style={{
          position:'absolute', inset:0, borderRadius:20,
          border:`2px solid ${colors.accent}`,
          pointerEvents:'none',
        }}
      />
    </motion.div>
  )
}

// ── Page principale ──────────────────────────────────────────────────────────
const SLIDE_INTERVAL = 5000

export default function Home() {
  const [goldSalons, setGoldSalons]     = useState([])
  const [salons, setSalons]             = useState([])
  const [allSalons, setAllSalons]       = useState([]) // pour le parallax
  const [loading, setLoading]           = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)
  const [search, setSearch]             = useState('')
  const [searchInput, setSearchInput]   = useState('')
  const [activeSlide, setActiveSlide]   = useState(0)
  const [mapSalon, setMapSalon]         = useState(null)
  const navigate = useNavigate()

  // Refs pour in-view
  const [catRef, catInView]     = useSection()
  const [gridRef, gridInView]   = useSection()

  const fetchSalons = useCallback(async () => {
    setLoading(true)
    try {
      const { data: all } = await supabase.from('salons').select('*').eq('is_listed', true)
        .order('rating', { ascending: false }).limit(15)

      const { data: gold } = await supabase.from('salons').select('*')
        .eq('tier', 'GOLD').eq('is_listed', true).limit(6)

      let query = supabase.from('salons').select('*').eq('is_listed', true)
        .order('tier', { ascending: false }).order('rating', { ascending: false })
      if (activeCategory) query = query.ilike('category', `%${activeCategory}%`)
      if (search) query = query.ilike('name', `%${search}%`)
      const { data: list } = await query.limit(40)

      setAllSalons(all || [])
      setGoldSalons(gold || [])
      setSalons(list || [])
    } catch (e) {
      console.error(e)
    }
    setLoading(false)
  }, [activeCategory, search])

  useEffect(() => { fetchSalons() }, [fetchSalons])

  useEffect(() => {
    if (goldSalons.length <= 1) return
    const t = setInterval(() => setActiveSlide(s => (s + 1) % goldSalons.length), SLIDE_INTERVAL)
    return () => clearInterval(t)
  }, [goldSalons.length])

  function handleSearch(e) {
    e.preventDefault()
    setSearch(searchInput)
    setTimeout(() => {
      document.getElementById('salons-section')?.scrollIntoView({ behavior:'smooth', block:'start' })
    }, 300)
  }

  const currentGold = goldSalons[activeSlide]

  return (
    <div style={{background:colors.bgMain, minHeight:'100vh', overflowX:'hidden'}}>
      <Navbar />

      {/* ══ HERO PARALLAX (21st.dev / Aceternity) ══ */}
      <div style={{
        background:`linear-gradient(160deg, #ECC8C8 0%, #F2D8D8 40%, ${colors.bgMain} 100%)`,
        position:'relative', overflow:'hidden',
      }}>
        {/* Blobs décoratifs animés */}
        <motion.div
          animate={{ scale:[1,1.15,1], x:[0,30,0], y:[0,-20,0] }}
          transition={{ duration:12, repeat:Infinity, ease:'easeInOut' }}
          style={{
            position:'absolute', top:'-15%', right:'-10%', width:600, height:600,
            borderRadius:'50%', pointerEvents:'none', zIndex:0,
            background:`radial-gradient(circle, rgba(212,175,55,0.15) 0%, transparent 70%)`,
          }}
        />
        <motion.div
          animate={{ scale:[1,1.2,1], x:[0,-25,0], y:[0,30,0] }}
          transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:2 }}
          style={{
            position:'absolute', bottom:'-10%', left:'-8%', width:500, height:500,
            borderRadius:'50%', pointerEvents:'none', zIndex:0,
            background:`radial-gradient(circle, rgba(74,14,23,0.08) 0%, transparent 70%)`,
          }}
        />

        {allSalons.length > 0
          ? <HeroParallax salons={allSalons} onCardClick={id => navigate(`/salon/${id}`)} />
          : (
            /* Hero simple si pas encore chargé */
            <section style={{
              minHeight:'100vh', display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center',
              textAlign:'center', padding:'120px 24px 80px',
              position:'relative', zIndex:1,
            }}>
              <motion.h1
                initial={{opacity:0,y:40}} animate={{opacity:1,y:0}}
                transition={{duration:0.7}}
                style={{
                  fontFamily:'Bebas Neue', fontSize:'clamp(4rem,12vw,9rem)',
                  color:colors.primary, letterSpacing:'.03em', lineHeight:.9,
                }}>
                {labels.heroTitle1}<br />
                <span style={{
                  background:`linear-gradient(135deg,${colors.accent},#c49b20)`,
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
                }}>{labels.heroTitle2}</span>
              </motion.h1>
            </section>
          )
        }
      </div>

      {/* ══ GOLD BANNER ══ */}
      {goldSalons.length > 0 && currentGold && (
        <motion.div
          initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.8}}
          style={{position:'relative', width:'100%', height:'85vh', minHeight:480, overflow:'hidden'}}
        >
          {getSalonImg(currentGold)
            ? <img src={currentGold.image_url} alt={currentGold.name}
                style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'}} />
            : <SalonPlaceholder salon={currentGold} style={{position:'absolute',inset:0}} />
          }
          <div style={{
            position:'absolute', inset:0,
            background:`linear-gradient(to right, rgba(74,14,23,0.95) 0%, rgba(74,14,23,0.7) 55%, rgba(74,14,23,0.2) 100%)`,
          }} />
          <div style={{
            position:'absolute', inset:0,
            background:`linear-gradient(to top, rgba(74,14,23,0.98) 0%, transparent 40%)`,
          }} />

          <div style={{
            position:'absolute', zIndex:1, inset:0,
            display:'flex', flexDirection:'column', justifyContent:'space-between',
            padding:'90px 32px 56px', maxWidth:1200, margin:'0 auto', left:0, right:0,
          }}>
            <motion.div
              initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:0.2}}
              style={{
                display:'inline-flex', alignItems:'center', gap:8,
                background:'rgba(212,175,55,0.18)', border:'1px solid rgba(212,175,55,0.5)',
                borderRadius:100, padding:'6px 16px', width:'fit-content',
                fontSize:'.7rem', fontWeight:800, letterSpacing:'.16em',
                textTransform:'uppercase', color:colors.accent,
              }}>✨ Nos Coups de Cœur</motion.div>

            <div>
              <motion.h2
                key={currentGold.id}
                initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
                transition={{duration:0.5, ease:[0.22,1,0.36,1]}}
                style={{
                  fontFamily:'Bebas Neue', letterSpacing:'.04em', lineHeight:1.02,
                  fontSize:'clamp(2.8rem,7vw,5.5rem)', marginBottom:12,
                  maxWidth:700, color:'#fff',
                }}>{currentGold.name}</motion.h2>

              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20,flexWrap:'wrap'}}>
                <span style={{fontFamily:'Bebas Neue',fontSize:'1.4rem',color:colors.accent}}>
                  ★ {Number(currentGold.rating||0).toFixed(1)}
                </span>
                <span style={{color:'rgba(255,255,255,0.4)'}}>·</span>
                <span style={{color:'rgba(255,255,255,0.7)',fontSize:'.85rem'}}>{currentGold.category}</span>
                {currentGold.address && (
                  <>
                    <span style={{color:'rgba(255,255,255,0.4)'}}>·</span>
                    <button
                      onClick={() => setMapSalon(currentGold)}
                      style={{color:'rgba(255,255,255,0.6)',fontSize:'.85rem',background:'none',border:'none',
                        borderBottom:`1px dashed rgba(212,175,55,0.4)`,cursor:'pointer',fontFamily:'inherit',padding:0}}
                    >📍 {currentGold.address}</button>
                  </>
                )}
              </div>

              <div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:24}}>
                <WhatsAppButton number={currentGold.whatsapp_number} name={currentGold.name}
                  className="detail-wa-btn" label="Contacter sur WhatsApp"
                  style={{width:'auto',maxWidth:280}} />
                <motion.button
                  whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                  onClick={() => navigate(`/salon/${currentGold.id}`)}
                  style={{
                    padding:'14px 24px', borderRadius:'var(--radius)',
                    background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.35)',
                    color:'#fff', fontWeight:700, fontSize:'.95rem',
                    cursor:'pointer', fontFamily:'inherit', backdropFilter:'blur(12px)',
                  }}>Voir la fiche →</motion.button>
              </div>

              {goldSalons.length > 1 && (
                <div style={{display:'flex',gap:8}}>
                  {goldSalons.map((_,i) => (
                    <motion.button key={i} onClick={()=>setActiveSlide(i)}
                      animate={{width: i===activeSlide ? 28 : 8, background: i===activeSlide ? colors.accent : 'rgba(255,255,255,0.3)'}}
                      style={{height:8,borderRadius:4,border:'none',cursor:'pointer',padding:0}}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* ══ STICKY SEARCH ══ */}
      <motion.div
        initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} transition={{delay:0.3}}
        style={{
          background:colors.bgMain, borderBottom:`1px solid rgba(74,14,23,0.1)`,
          padding:'16px 24px', position:'sticky', top:0, zIndex:50,
          boxShadow:'0 2px 16px rgba(74,14,23,0.08)',
        }}>
        <div style={{maxWidth:560,margin:'0 auto'}}>
          <form onSubmit={handleSearch} style={{
            display:'flex', borderRadius:50, overflow:'hidden',
            border:`1.5px solid rgba(74,14,23,0.18)`, background:'#fff',
            boxShadow:'0 2px 12px rgba(74,14,23,0.06)',
          }}>
            <input type="text" placeholder="Rechercher un salon…"
              value={searchInput} onChange={e=>setSearchInput(e.target.value)}
              style={{flex:1,padding:'12px 20px',border:'none',outline:'none',
                background:'transparent',color:colors.primary,fontSize:'.92rem',fontFamily:'inherit'}}
            />
            <button type="submit" style={{
              padding:'12px 22px', border:'none',
              background:`linear-gradient(135deg,${colors.primary},#6b1525)`,
              color:'#fff', fontWeight:700, fontSize:'.88rem',
              cursor:'pointer', fontFamily:'inherit',
            }}>Rechercher</button>
          </form>
        </div>
      </motion.div>

      {/* ══ CATÉGORIES ══ */}
      <section ref={catRef} style={{
        padding:'56px 24px 40px',
        background:`linear-gradient(180deg, ${colors.bgMain} 0%, ${colors.bgSection} 100%)`,
      }}>
        <div style={{maxWidth:1200,margin:'0 auto'}}>
          <motion.div
            initial={{opacity:0,y:24}} animate={catInView?{opacity:1,y:0}:{}}
            transition={{duration:0.6}} style={{marginBottom:28}}>
            <h2 style={{
              fontFamily:'Bebas Neue', fontSize:'clamp(1.8rem,4vw,2.6rem)',
              letterSpacing:'.06em', color:colors.primary,
            }}>Par <span style={{color:colors.accent}}>Catégorie</span></h2>
          </motion.div>
          <div className="cat-grid">
            {CATEGORIES.map((c, i) => (
              <motion.button
                key={c.slug}
                custom={i} variants={scaleIn}
                initial="hidden" animate={catInView?'visible':'hidden'}
                whileHover={{ scale:1.06, y:-3 }}
                whileTap={{ scale:0.97 }}
                className={`cat-card ${activeCategory===c.slug?'active':''}`}
                style={activeCategory===c.slug ? {
                  background:`rgba(212,175,55,0.15)`,
                  borderColor:colors.accent,
                } : {
                  background:'rgba(255,255,255,0.7)',
                  borderColor:'rgba(74,14,23,0.1)',
                  backdropFilter:'blur(8px)',
                }}
                onClick={()=>{
                  setActiveCategory(activeCategory===c.slug?null:c.slug)
                  setTimeout(()=>document.getElementById('salons-section')?.scrollIntoView({behavior:'smooth',block:'start'}),300)
                }}
              >
                <img className="cat-img" src={c.img} alt={c.label} loading="lazy" />
                <span className="cat-name" style={{color: activeCategory===c.slug ? colors.accent : colors.textMuted}}>
                  {c.label}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ══ GRILLE SALONS ══ */}
      <section id="salons-section" ref={gridRef} style={{
        padding:'0 24px 64px', background:colors.bgSection,
      }}>
        <div style={{maxWidth:1200,margin:'0 auto'}}>
          <motion.div
            initial={{opacity:0,y:24}} animate={gridInView?{opacity:1,y:0}:{}}
            transition={{duration:0.6}}
            style={{
              display:'flex', alignItems:'baseline',
              justifyContent:'space-between', padding:'48px 0 28px',
            }}>
            <h2 style={{fontFamily:'Bebas Neue',fontSize:'clamp(1.8rem,4vw,2.6rem)',letterSpacing:'.06em',color:colors.primary}}>
              {activeCategory
                ? <>{CATEGORIES.find(c=>c.slug===activeCategory)?.emoji} <span style={{color:colors.accent}}>{CATEGORIES.find(c=>c.slug===activeCategory)?.label}</span></>
                : <>Tous les <span style={{color:colors.accent}}>Salons</span></>
              }
            </h2>
            {activeCategory && (
              <button onClick={()=>setActiveCategory(null)}
                style={{fontSize:'.8rem',fontWeight:700,color:colors.accent,letterSpacing:'.08em',
                  textTransform:'uppercase',background:'none',border:'none',cursor:'pointer'}}>
                Tout voir →
              </button>
            )}
          </motion.div>

          {loading ? (
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'60px',gap:12,color:colors.textMuted}}>
              <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.7,ease:'linear'}}
                style={{width:20,height:20,border:`2px solid rgba(74,14,23,0.15)`,
                  borderTopColor:colors.primary,borderRadius:'50%'}} />
              Chargement…
            </div>
          ) : salons.length === 0 ? (
            <div style={{textAlign:'center',padding:'60px 24px',color:colors.textMuted}}>
              <span style={{fontSize:'3rem',display:'block',marginBottom:12}}>💅</span>
              Aucun salon trouvé
            </div>
          ) : (
            <div className="restaurants-grid">
              {salons.map((s, i) => (
                <motion.div
                  key={s.id}
                  custom={i} variants={fadeUp}
                  initial="hidden" animate={gridInView?'visible':'hidden'}
                >
                  <SalonCard salon={s} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══ CTA GÉRANTS ══ */}
      <motion.section
        initial={{opacity:0,y:32}}
        whileInView={{opacity:1,y:0}}
        viewport={{once:true,margin:'-60px'}}
        transition={{duration:0.7,ease:[0.22,1,0.36,1]}}
        style={{
          margin:'0 24px 64px',
          borderRadius:24,
          background:`linear-gradient(135deg, ${colors.primary} 0%, #6b1525 100%)`,
          padding:'48px 40px',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          flexWrap:'wrap', gap:28,
          boxShadow:`0 16px 48px rgba(74,14,23,0.25)`,
          overflow:'hidden', position:'relative',
        }}>
        {/* Glow deco */}
        <div style={{
          position:'absolute', top:'-30%', right:'-10%',
          width:300, height:300, borderRadius:'50%',
          background:'radial-gradient(circle,rgba(212,175,55,0.2) 0%,transparent 70%)',
          pointerEvents:'none',
        }} />
        <div style={{position:'relative',zIndex:1}}>
          <div style={{fontSize:'.7rem',fontWeight:800,letterSpacing:'.16em',textTransform:'uppercase',
            color:colors.accent,marginBottom:10}}>💅 Vous gérez un salon ?</div>
          <h3 style={{fontFamily:'Bebas Neue',fontSize:'2.2rem',letterSpacing:'.06em',
            marginBottom:8,color:'#fff'}}>Rejoignez ZWINA DZ</h3>
          <p style={{color:'rgba(255,255,255,0.65)',fontSize:'.88rem',maxWidth:420,lineHeight:1.65}}>
            Des milliers d'Algéroises cherchent un salon chaque jour. Inscrivez votre établissement et soyez visible dès aujourd'hui.
          </p>
        </div>
        <motion.button
          whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.97}}
          onClick={()=>navigate('/gerants')}
          style={{
            background:`linear-gradient(135deg,${colors.accent},#c49b20)`,
            color:'#000', border:'none', borderRadius:14,
            padding:'15px 36px', fontWeight:800, fontSize:'1rem',
            cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap',
            boxShadow:`0 4px 20px rgba(212,175,55,0.4)`,
            position:'relative', zIndex:1,
          }}>
          Voir nos offres →
        </motion.button>
      </motion.section>

      {/* ══ FOOTER ══ */}
      <footer style={{
        background:colors.primary, color:'#fff',
        padding:'48px 24px', textAlign:'center',
        borderTop:`1px solid rgba(255,255,255,0.05)`,
      }}>
        <motion.div
          initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}}
          viewport={{once:true}} transition={{duration:0.6}}>
          <div style={{fontFamily:'Bebas Neue',fontSize:'2rem',letterSpacing:'.14em',marginBottom:8}}>
            ZWINA <span style={{color:colors.accent}}>DZ</span>
          </div>
          <div style={{fontSize:'.82rem',color:'rgba(255,255,255,0.5)',marginBottom:24}}>
            Les meilleurs salons d'Alger
          </div>
          <div style={{display:'flex',gap:20,justifyContent:'center',flexWrap:'wrap',marginBottom:28}}>
            <a href="#" onClick={e=>{e.preventDefault();navigate('/gerants')}}
              style={{fontSize:'.82rem',color:'rgba(255,255,255,0.65)',textDecoration:'none',
                transition:'color .2s'}}
              onMouseOver={e=>e.currentTarget.style.color=colors.accent}
              onMouseOut={e=>e.currentTarget.style.color='rgba(255,255,255,0.65)'}
            >Espace Gérants</a>
            <a href="#" onClick={e=>{e.preventDefault();navigate('/dashboard')}}
              style={{fontSize:'.78rem',color:'rgba(255,255,255,0.35)',textDecoration:'none'}}>Mon espace</a>
            <a href="#" onClick={e=>{e.preventDefault();navigate('/admin')}}
              style={{fontSize:'.72rem',color:'rgba(255,255,255,0.15)',textDecoration:'none'}}>Admin</a>
          </div>
          <div style={{fontSize:'.72rem',color:'rgba(255,255,255,0.25)'}}>
            © 2026 ZWINA DZ — Tous droits réservés
          </div>
        </motion.div>
      </footer>

      {mapSalon && <MapModal restaurant={mapSalon} onClose={()=>setMapSalon(null)} />}
    </div>
  )
}
