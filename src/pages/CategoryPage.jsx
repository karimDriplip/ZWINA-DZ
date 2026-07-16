import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import RestaurantCard from '../components/RestaurantCard.jsx'
import { supabase } from '../lib/supabase.js'

export default function CategoryPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('restaurants')
        .select('*')
        .ilike('category', `%${slug}%`)
        .eq('is_listed', true)
        .order('tier', { ascending: false })
        .order('rating', { ascending: false })
      setRestaurants(data || [])
      setLoading(false)
    }
    load()
  }, [slug])

  return (
    <div className="page-enter">
      <Navbar />
      <div className="section" style={{paddingTop: 100}}>
        <button style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',marginBottom:24,fontSize:'.88rem',fontFamily:'inherit'}} onClick={() => navigate(-1)}>← Retour</button>
        <div className="section-header">
          <h1 className="section-title" style={{textTransform:'capitalize'}}>{slug}</h1>
          <span style={{color:'var(--text-muted)',fontSize:'.85rem'}}>{restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''}</span>
        </div>
        {loading
          ? <div className="loading"><div className="spinner" />Chargement…</div>
          : restaurants.length === 0
            ? <div className="empty-state"><span className="emoji">🍴</span>Aucun restaurant dans cette catégorie</div>
            : <div className="restaurants-grid">{restaurants.map(r => <RestaurantCard key={r.id} restaurant={r} />)}</div>
        }
      </div>
    </div>
  )
}
