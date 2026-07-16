export function Stars({ rating, size = '1rem' }) {
  return (
    <span style={{ display: 'inline-flex', gap: '2px' }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ fontSize: size, color: i <= Math.round(rating) ? '#F59E0B' : '#333' }}>★</span>
      ))}
    </span>
  )
}

export function StarSelect({ value, onChange }) {
  return (
    <div className="star-select">
      {[1,2,3,4,5].map(i => (
        <button key={i} type="button" className="star-btn" onClick={() => onChange(i)}>
          <span style={{ color: i <= value ? '#F59E0B' : '#444' }}>★</span>
        </button>
      ))}
    </div>
  )
}
