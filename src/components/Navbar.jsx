import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '../config.js'

const { colors, appNameParts } = APP_CONFIG

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <nav className={`nav ${scrolled ? 'scrolled' : ''}`} style={{
      background: scrolled ? 'rgba(250,250,250,0.96)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? `1px solid rgba(74,14,23,0.1)` : 'none',
      justifyContent: 'center',
    }}>
      <Link to="/" className="nav-logo" style={{
        fontFamily:'Bebas Neue',
        fontSize:'clamp(1.6rem, 4vw, 2.2rem)',
        letterSpacing:'.12em',
        color: colors.primary,
      }}>
        {appNameParts[0]}<span style={{color: colors.accent}}>{appNameParts[1]}</span>
      </Link>
    </nav>
  )
}
