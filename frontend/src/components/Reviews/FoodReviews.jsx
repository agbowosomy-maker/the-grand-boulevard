
import { useEffect, useState } from "react";

import {
  getFoodReviews,
  getFoodReviewSummary,
} from "../services/reviewService";

import StarRating from "./StarRating";
import "./food-reviews.css";

export default function FoodReviews({ slug }) {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      setLoading(true);
      setError("");

      try {
        const [reviewData, summaryData] = await Promise.all([
          getFoodReviews(slug),
          getFoodReviewSummary(slug),
        ]);

        if (active) {
          setReviews(reviewData.results ?? reviewData);
          setSummary(summaryData);
        }
      } catch {
        if (active) {
          setError("Unable to load customer reviews.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReviews();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="food-reviews">
        <p>Loading customer reviews...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="food-reviews">
        <p role="alert">{error}</p>
      </section>
    );
  }

  return (
    <section className="food-reviews">
      <div className="food-reviews-heading">
        <div>
          <span className="reviews-eyebrow">
            CUSTOMER FEEDBACK
          </span>
          <h2>What people are saying.</h2>
        </div>

        {summary && (
          <div className="review-overview">
            <strong>{summary.average_rating.toFixed(1)}</strong>
            <StarRating
              value={Math.round(summary.average_rating)}
              readOnly
            />
            <span>
              {summary.total_reviews} approved reviews
            </span>
          </div>
        )}
      </div>

      {summary && (
        <div className="rating-breakdown">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count =
              summary.rating_breakdown[String(rating)] || 0;

            const percentage = summary.total_reviews
              ? (count / summary.total_reviews) * 100
              : 0;

            return (
              <div className="rating-row" key={rating}>
                <span>{rating} stars</span>

                <div className="rating-track">
                  <div
                    className="rating-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span>{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="reviews-empty">
          <h3>No reviews yet</h3>
          <p>
            Customer feedback will appear here once reviews
            have been approved.
          </p>
        </div>
      ) : (
        <div className="food-review-list">
          {reviews.map((review) => (
            <article className="food-review" key={review.id}>
              <div className="food-review-header">
                <strong>{review.customer_name}</strong>
                <StarRating
                  value={review.rating}
                  readOnly
                  size={16}
                />
              </div>

              <p>{review.comment}</p>

              <small>
                {new Date(review.created_at).toLocaleDateString(
                  "en-GB",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
