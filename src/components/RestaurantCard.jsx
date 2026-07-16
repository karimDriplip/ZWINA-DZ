import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Stars } from './StarRating.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'
import MapModal from './MapModal.jsx'

const CATEGORY_EMOJI = {
  pizza: '🍕', burger: '🍔', sushi: '🍣', gastro: '🍽️',
  local: '🫕', algérien: '🫕', desserts: '🍰', 'fast food': '🌯', indien: '🍛',
  thai: '🌶️', kebab: '🥙', poisson: '🐟', bbq: '🔥', grillades: '🔥',
  brunch: '☕', tapas: '🥘', salade: '🥗', italien: '🍝', traiteur: '🍽️',
}

const CATEGORY_IMG = {
  gastro: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=80',
  poisson: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80',
  grillades: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&q=80',
  brunch: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=400&q=80',
  italien: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80',
  tapas: 'https://images.unsplash.com/photo-1515443961218-a51367888e4b?w=400&q=80',
  salade: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80',
  local: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80',
  algérien: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
  sushi: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&q=80',
}

function getEmoji(cat) {
  return CATEGORY_EMOJI[(cat || '').toLowerCase()] || '🍴'
}

function getCategoryImg(cat) {
  return CATEGORY_IMG[(cat || '').toLowerCase()] || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=80'
}

export default function RestaurantCard({ restaurant }) {
  const [mapOpen, setMapOpen] = useState(false)
  const tier = (restaurant.tier || 'free').toLowerCase()
  const hasTier = ['gold', 'silver', 'bronze'].includes(tier)

  return (
    <React.Fragment>
    <Link to={`/restaurant/${restaurant.id}`} className={`resto-card tier-${tier}`}>
      <div className="resto-img-wrap">
        <img
          src={restaurant.image_url || getCategoryImg(restaurant.category)}
          alt={restaurant.name}
          className="resto-img"
          loading="lazy"
          onError={e => { e.target.src = getCategoryImg(restaurant.category) }}
        />
        {hasTier && (
          <span style={{
            position:'absolute', top:10, left:10,
            background:'rgba(0,0,0,0.5)',
            backdropFilter:'blur(8px)',
            borderRadius:8, padding:'4px 8px',
            fontSize:'.9rem', lineHeight:1,
          }}>💛</span>
        )}
      </div>
      <div className="resto-body">
        <div className="resto-name">{restaurant.name}</div>
        <div className="resto-meta">
          <span>{getEmoji(restaurant.category)} {restaurant.category}</span>
          {restaurant.address && (
            <>
              <span style={{color:'var(--border)'}}>·</span>
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); setMapOpen(true) }}
                style={{
                  overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:120,
                  color:'var(--text-muted)', background:'none', border:'none',
                  borderBottom:'1px dashed rgba(255,255,255,0.2)',
                  cursor:'pointer', fontFamily:'inherit', fontSize:'inherit',
                  padding:0, transition:'color .2s',
                }}
                onMouseOver={e => e.currentTarget.style.color='#F59E0B'}
                onMouseOut={e => e.currentTarget.style.color='var(--text-muted)'}
              >
                📍 {restaurant.address}
              </button>
            </>
          )}
        </div>
        <div className="resto-footer">
          <div className="resto-rating">
            <span style={{color:'var(--gold)'}}>★</span>
            {Number(restaurant.rating || 0).toFixed(1)}
            <span>({restaurant.review_count || 0})</span>
          </div>
          {tier === 'bronze'
            ? restaurant.phone && (
              <a href={`tel:+${restaurant.phone}`} className="resto-wa" style={{color:'#B45309',background:'rgba(180,83,9,0.12)',borderColor:'rgba(180,83,9,0.2)'}}
                onClick={e => e.stopPropagation()}>
                📞 Appeler
              </a>
            )
            : <WhatsAppButton number={restaurant.whatsapp_number} name={restaurant.name} className="resto-wa" label="WhatsApp" />
          }
        </div>
      </div>
    </Link>
    {mapOpen && <MapModal restaurant={restaurant} onClose={() => setMapOpen(false)} />}
    </React.Fragment>
  )
}
