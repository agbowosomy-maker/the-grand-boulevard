
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import StarRating from "../components/Reviews/StarRating";

import {
  submitReview,
  getReviewableOrderItems,
} from "../services/reviewService";

import "../styles/food-reviews.css";

export default function WriteReviewPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [orderItem, setOrderItem] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await getReviewableOrderItems();
        setItems(data.results ?? data);
      } catch {
        setError("Unable to load your eligible purchases.");
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!orderItem) {
      setError("Please select a purchased meal.");
      return;
    }

    if (rating < 1 || rating > 5) {
      setError("Please select a rating.");
      return;
    }

    if (comment.trim().length < 10) {
      setError("Please write at least 10 characters.");
      return;
    }

    setSubmitting(true);

    try {
      await submitReview({
        order_item: Number(orderItem),
        rating,
        comment: comment.trim(),
      });

      setSuccess(
        "Your review has been submitted and is awaiting approval."
      );

      setOrderItem("");
      setRating(0);
      setComment("");

      navigate("/account/reviews");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.order_item?.[0] ||
        err.response?.data?.comment?.[0] ||
        "Your review could not be submitted."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p>Loading your purchases...</p>;
  }

  return (
    <main className="write-review-page">
      <span className="reviews-eyebrow">
        THE GRAND BOULEVARD
      </span>

      <h1>Share your experience.</h1>

      <p>
        Your feedback helps other customers decide what to try.
      </p>

      {items.length === 0 ? (
        <section className="reviews-empty">
          <h2>No eligible purchases</h2>
          <p>
            You can review meals from orders that have been delivered
            and have not already been reviewed.
          </p>
        </section>
      ) : (
        <form className="write-review-form" onSubmit={handleSubmit}>
          <label>
            Choose a meal
            <select
              value={orderItem}
              onChange={(event) => setOrderItem(event.target.value)}
              required
            >
              <option value="">Select a purchased meal</option>

              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.food_name} — Order {item.order_reference}
                </option>
              ))}
            </select>
          </label>

          <div className="review-rating-field">
            <label>Your rating</label>
            <StarRating
              value={rating}
              onChange={setRating}
              size={28}
            />
          </div>

          <label>
            Your review
            <textarea
              rows="6"
              maxLength="1500"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Tell us about the meal and your experience..."
              required
            />
            <small>{comment.length}/1500 characters</small>
          </label>

          {error && (
            <p className="review-error" role="alert">{error}</p>
          )}

          {success && (
            <p className="review-success" role="status">{success}</p>
          )}

          <button type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit review"}
          </button>

          <p className="review-disclaimer">
            Reviews are checked before appearing publicly.
          </p>
        </form>
      )}
    </main>
  );
}
