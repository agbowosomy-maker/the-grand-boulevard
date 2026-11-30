
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyReviews,
  withdrawReview,
} from "../services/reviewService";

import StarRating from "../components/Reviews/StarRating";
import "../styles/food-reviews.css";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReviews() {
    setLoading(true);
    setError("");

    try {
      const data = await getMyReviews();
      setReviews(data.results ?? data);
    } catch {
      setError("Unable to load your reviews.");
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {
  const fetchReviews = async () => {
    // Move your existing loadReviews() logic here
  };

  fetchReviews();
}, []);


  async function handleWithdraw(id) {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this review?"
    );

    if (!confirmed) return;

    try {
      await withdrawReview(id);
      await loadReviews();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to withdraw this review."
      );
    }
  }

  if (loading) return <p>Loading your reviews...</p>;

  return (
    <main className="my-reviews-page">
      <span className="reviews-eyebrow">YOUR ACCOUNT</span>
      <h1>Your reviews</h1>
      <p>Manage the feedback you have shared with us.</p>

      {error && <p className="review-error">{error}</p>}

      {!error && reviews.length === 0 && (
        <section className="reviews-empty">
          <h2>You have not written any reviews yet.</h2>
          <p>
            Once an eligible order has been delivered,
            you can share your experience.
          </p>
          <Link to="/account/orders">View your orders</Link>
        </section>
      )}

      <div className="my-review-list">
        {reviews.map((review) => (
          <article className="my-review-card" key={review.id}>
            <div className="my-review-header">
              <div>
                <span
                  className={`review-status status-${review.moderation_status}`}
                >
                  {review.moderation_status}
                </span>

                <h2>{review.food_name}</h2>

                <StarRating
                  value={review.rating}
                  readOnly
                  size={17}
                />
              </div>

              <small>
                Order {review.order_reference}
              </small>
            </div>

            <p>{review.comment}</p>

            {review.moderation_note && (
              <p className="review-moderation-note">
                Moderation note: {review.moderation_note}
              </p>
            )}

            {review.moderation_status !== "withdrawn" && (
              <div className="my-review-actions">
                <Link to={`/account/reviews/${review.id}/edit`}>
                  Edit review
                </Link>

                <button
                  type="button"
                  onClick={() => handleWithdraw(review.id)}
                >
                  Withdraw review
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
