
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getMyReviews,
  updateReview,
} from "../services/reviewService";

import StarRating from "../components/Reviews/StarRating";
import "../styles/food-reviews.css";

export default function EditReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [review, setReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReview() {
      try {
        const data = await getMyReviews();
        const results = data.results ?? data;

        const existing = results.find(
          (item) => String(item.id) === String(id)
        );

        if (!existing || existing.moderation_status === "withdrawn") {
          setError("This review cannot be edited.");
          return;
        }

        setReview(existing);
        setRating(existing.rating);
        setComment(existing.comment);
      } catch {
        setError("Unable to load this review.");
      } finally {
        setLoading(false);
      }
    }

    loadReview();
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!rating) {
      setError("Please select a rating.");
      return;
    }

    if (comment.trim().length < 10) {
      setError("Please write at least 10 characters.");
      return;
    }

    setSaving(true);

    try {
      await updateReview(id, {
        rating,
        comment: comment.trim(),
      });

      navigate("/account/reviews");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.comment?.[0] ||
        "Unable to update your review."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading review...</p>;

  if (!review) {
    return (
      <main className="write-review-page">
        <p>{error || "Review not found."}</p>
      </main>
    );
  }

  return (
    <main className="write-review-page">
      <span className="reviews-eyebrow">YOUR ACCOUNT</span>
      <h1>Edit your review.</h1>
      <p>{review.food_name}</p>

      <form className="write-review-form" onSubmit={handleSubmit}>
        <label>Your rating</label>

        <StarRating
          value={rating}
          onChange={setRating}
          size={28}
        />

        <label>
          Your review
          <textarea
            rows="6"
            maxLength="1500"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            required
          />
        </label>

        {error && <p className="review-error">{error}</p>}

        <p className="review-disclaimer">
          Editing an approved review sends it for moderation again.
        </p>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </main>
  );
}
