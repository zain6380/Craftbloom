import { Star } from "./Icons.jsx";
import "./Stars.css";

export default function Stars({ rating = 5, count, showValue = true, size = 14 }) {
  const rounded = Math.round(rating);

  return (
    <span className="stars" aria-label={`Rated ${rating} out of 5`}>
      <span className="stars__icons" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => (
          <Star key={index} size={size} filled={index <= rounded} />
        ))}
      </span>
      {showValue && <span className="stars__value">{rating.toFixed(1)}</span>}
      {typeof count === "number" && (
        <span className="stars__count">({count})</span>
      )}
    </span>
  );
}
