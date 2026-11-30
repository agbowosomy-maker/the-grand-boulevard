
import { Star } from "lucide-react";
import '../../styles/star-rating.css'

export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = 20,
}) {
  const rating = Number(value) || 0;

  return (
    <div
      className="star-rating"
      role={readOnly ? "img" : "group"}
      aria-label={
        readOnly
          ? `Rated ${rating} out of 5`
          : `Select a rating. Current rating ${rating} out of 5`
      }
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={
            star <= rating
              ? "star-button active"
              : "star-button"
          }
          onClick={() => !readOnly && onChange?.(star)}
          disabled={readOnly}
          aria-label={`${star} star${star === 1 ? "" : "s"}`}
          aria-pressed={!readOnly ? star === rating : undefined}
        >
          <Star
            size={size}
            fill={star <= rating ? "currentColor" : "none"}
          />
        </button>
      ))}
    </div>
  );
}
