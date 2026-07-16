import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import WhatsAppButton from './WhatsAppButton.jsx'
import MapModal from './MapModal.jsx'
import { APP_CONFIG } from '../config.js'

const { colors } = APP_CONFIG

// Gradients élégants par catégorie — pas d'Unsplash
const CAT_GRADIENT = {
  coiffure:   'linear-gradient(145deg,#C96E8F 0%,#8B2252 100%)',
  hammam:     'linear-gradient(145deg,#C4956A 0%,#7A4A2A 100%)',
  spa:        'linear-gradient(145deg,#7EB8C4 0%,#2E7A8C 100%)',
  onglerie:   'linear-gradient(145deg,#D4A0B5 0%,#8B3A6A 100%)',
  maquillage: 'linear-gradient(145deg,#D4607A 0%,#8B1A30 100%)',
  épilation:  'linear-gradient(145deg,#E5A9A9 0%,#8B3050 100%)',
  epilation:  'linear-gradient(145deg,#E5A9A9 0%,#8B3050 100%)',
  massage:    'linear-gradient(145deg,#A89CC8 0%,#5A3E88 100%)',
  institut:   'linear-gradient(145deg,#C4A882 0%,#7A5A32 100%)',
  barbier:    'linear-gradient(145deg,#8EC4A8 0%,#2E7A5A 100%)',
  sourcils:   'linear-gradient(145deg,#D4A0A0 0%,#8B3030 100%)',
  default:    'linear-gradient(145deg,#C96E8F 0%,#4A0E17 100%)',
}

const CAT_EMOJI = {
  coiffure:'✂️', hammam:'♨️', spa:'🧖', onglerie:'💅',
  maquillage:'💄', épilation:'🌸', epilation:'🌸',
  massage:'🤲', institut:'🏛️', barbier:'🪒', sourcils:'👁️',
}

function getGradient(cat) {
  return CAT_GRADIENT[(cat||'').toLowerCase()] || CAT_GRADIENT.default
}

function getEmoji(cat) {
  return CAT_EMOJI[(cat||'').toLowerCase()] || '💆'
}

export default function SalonCard({ salon }) {
  const [mapOpen, setMapOpen] = useState(false)
  const tier = (salon.tier || 'free').toLowerCase()
  const hasTier = ['gold','silver','bronze'].includes(tier)

  return (
    <React.Fragment>
      <motion.div whileHover={{ y:-5 }} transition={{ type:'spring', stiffness:400, damping:25 }}>
        <Link to={`/salon/${salon.id}`} style={{
          display:'block', textDecoration:'none', color:'inherit',
          background:'#fff',
          border:`1px solid rgba(74,14,23,0.1)`,
          borderRadius:20, overflow:'hidden',
          boxShadow:'0 2px 16px rgba(74,14,23,0.06)',
          transition:'box-shadow .25s',
        }}>
          {/* Image / Placeholder */}
          <div style={{position:'relative', height:190, overflow:'hidden'}}>
            {salon.image_url
              ? <img src={salon.image_url} alt={salon.name}
                  style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}} />
              : (
                <div style={{
                  width:'100%', height:'100%',
                  background: getGradient(salon.category),
                  display:'flex', flexDirection:'column',
                  alignItems:'center', justifyContent:'center', gap:8,
                }}>
                  <span style={{fontSize:'3rem',lineHeight:1}}>{getEmoji(salon.category)}</span>
                  <span style={{
                    fontFamily:'Bebas Neue', fontSize:'.72rem', letterSpacing:'.2em',
                    color:'rgba(255,255,255,0.7)', textTransform:'uppercase',
                  }}>{salon.category}</span>
                </div>
              )
            }
            {/* Overlay subtil en bas */}
            <div style={{
              position:'absolute',bottom:0,left:0,right:0,height:60,
              background:'linear-gradient(to top,rgba(74,14,23,0.18),transparent)',
            }} />
            {hasTier && (
              <div style={{
                position:'absolute',top:12,left:12,
                background:'rgba(74,14,23,0.65)',backdropFilter:'blur(8px)',
                borderRadius:8,padding:'3px 8px',fontSize:'.82rem',lineHeight:1,
              }}>✨</div>
            )}
          </div>

          {/* Corps */}
          <div style={{padding:'14px 16px 16px', background:'#fff'}}>
            <div style={{
              fontWeight:700, fontSize:'1rem', marginBottom:4,
              color:colors.primary, whiteSpace:'nowrap',
              overflow:'hidden', textOverflow:'ellipsis',
            }}>{salon.name}</div>

            <div style={{display:'flex',alignItems:'center',gap:6,fontSize:'.78rem',color:colors.textMuted,marginBottom:12}}>
              <span>{getEmoji(salon.category)} {salon.category}</span>
              {salon.address && (
                <>
                  <span style={{color:'rgba(74,14,23,0.2)'}}>·</span>
                  <button
                    onClick={e=>{e.preventDefault();e.stopPropagation();setMapOpen(true)}}
                    style={{
                      overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:120,
                      color:colors.textMuted,background:'none',border:'none',
                      borderBottom:`1px dashed rgba(212,175,55,0.5)`,
                      cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',padding:0,
                    }}
                    onMouseOver={e=>e.currentTarget.style.color=colors.accent}
                    onMouseOut={e=>e.currentTarget.style.color=colors.textMuted}
                  >📍 {salon.address}</button>
                </>
              )}
            </div>

            <div style={{
              display:'flex', alignItems:'center', justifyContent:'space-between',
              borderTop:`1px solid rgba(74,14,23,0.07)`, paddingTop:10,
            }}>
              <div style={{display:'flex',alignItems:'center',gap:3,fontWeight:700,fontSize:'.82rem',color:colors.primary}}>
                <span style={{color:colors.accent}}>★</span>
                {Number(salon.rating||0).toFixed(1)}
                <span style={{color:colors.textMuted,fontWeight:400,fontSize:'.75rem',marginLeft:2}}>
                  ({salon.review_count||0})
                </span>
              </div>
              {tier === 'bronze'
                ? salon.phone && (
                  <a href={`tel:+${salon.phone}`} className="resto-wa"
                    style={{color:colors.primary,background:`rgba(74,14,23,0.07)`,borderColor:`rgba(74,14,23,0.15)`}}
                    onClick={e=>e.stopPropagation()}>📞 Appeler</a>
                )
                : <WhatsAppButton number={salon.whatsapp_number} name={salon.name} className="resto-wa" label="WhatsApp" />
              }
            </div>
          </div>
        </Link>
      </motion.div>

      {mapOpen && <MapModal restaurant={salon} onClose={()=>setMapOpen(false)} />}
    </React.Fragment>
  )
}
