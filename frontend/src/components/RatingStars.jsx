import { Star } from 'lucide-react'

function RatingStars({ value = 0, onChange, readOnly = false }) {
  return (
    <div className="inline-flex items-center gap-1" role={readOnly ? 'img' : 'radiogroup'} aria-label={`Rating ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value
        if (readOnly) {
          return (
            <Star
              key={star}
              className={`h-5 w-5 ${
                filled ? 'fill-[#CA8A04] text-[#CA8A04]' : 'text-[#CBD5E1]'
              }`}
            />
          )
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            className="rounded p-0.5 transition duration-150 hover:scale-105"
          >
            <Star
              className={`h-6 w-6 ${
                filled ? 'fill-[#CA8A04] text-[#CA8A04]' : 'text-[#CBD5E1]'
              }`}
            />
          </button>
        )
      })}
    </div>
  )
}

export default RatingStars
