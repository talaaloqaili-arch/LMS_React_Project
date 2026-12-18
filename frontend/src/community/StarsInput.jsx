import { Star } from 'lucide-react'
import { useState } from 'react'

// Five stars to choose from
export default function StarsInput({ value, onChange }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="stars-input" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((number) => (
        <button
          key={number}
          type="button"
          role="radio"
          aria-checked={value === number}
          aria-label={`${number} of 5`}
          className={number <= (hover || value) ? 'on' : ''}
          onMouseEnter={() => setHover(number)}
          onClick={() => onChange(number)}
        >
          <Star size={28} fill="currentColor" aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
