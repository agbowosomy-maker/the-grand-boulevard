
import { useEffect, useState } from "react";

import {
  getAdminReviews,
  moderateReview,
} from "../../services/reviewService";

import StarRating from "../../components/Reviews/StarRating";
import "../../styles/admin-reviews.css";

const FILTERS = [
  "pending",
  "approved",
  "rejected",
  "withdrawn",
];

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [ratingFilter, setRatingFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  async function loadReviews() {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminReviews({
        status: filter,
        rating: ratingFilter,
        search,
      });

      setReviews(data.results ?? data);
    } catch {
      setError("Unable to load customer reviews.");
    } finally {
      setLoading(false);
    }
  }

useEffect(() => {
  const fetchReviews = async () => {
    // Move your existing loadReviews() logic here
  };

  fetchReviews();
}, [filter, ratingFilter]);


  async function handleModeration(review, decision) {
    const note = window.prompt(
      decision === "rejected"
        ? "Enter a moderation note:"
        : "Optional moderation note:",
      ""
    );

    if (note === null) return;

    if (decision === "rejected" && !note.trim()) {
      setError("Provide a reason when rejecting a review.");
      return;
    }

    setProcessingId(review.id);
    setError("");

    try {
      await moderateReview(
        review.id,
        decision,
        note.trim()
      );

      await loadReviews();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update the review."
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <main className="admin-reviews">
      <header className="admin-reviews-header">
        <span>THE GRAND BOULEVARD / ADMINISTRATION</span>
        <h1>Customer reviews</h1>
        <p>
          Review customer feedback before it appears publicly.
        </p>
      </header>

      <section className="admin-review-filters">
        <input
          type="search"
          value={search}
          placeholder="Search customer, meal or review..."
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          {FILTERS.map((value) => (
            <option value={value} key={value}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </option>
          ))}
        </select>

        <select
          value={ratingFilter}
          onChange={(event) => setRatingFilter(event.target.value)}
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option value={value} key={value}>
              {value} stars
            </option>
          ))}
        </select>

        <button type="button" onClick={loadReviews}>
          Search
        </button>
      </section>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p>No reviews found.</p>
      ) : (
        <section className="admin-review-list">
          {reviews.map((review) => (
            <article
              className="admin-review-card"
              key={review.id}
            >
              <div className="admin-review-top">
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
                  {new Date(review.created_at).toLocaleDateString(
                    "en-GB"
                  )}
                </small>
              </div>

              <p>{review.comment}</p>

              <div className="admin-review-meta">
                <span>Customer: {review.customer_name}</span>
                <span>Order: {review.order_reference}</span>
              </div>

              {review.moderation_status === "pending" ||
              review.moderation_status === "approved" ? (
                <div className="admin-review-actions">
                  <button
                    type="button"
                    disabled={processingId === review.id}
                    onClick={() =>
                      handleModeration(review, "approved")
                    }
                  >
                    Approve
                  </button>

                  <button
                    type="button"
                    className="reject-review"
                    disabled={processingId === review.id}
                    onClick={() =>
                      handleModeration(review, "rejected")
                    }
                  >
                    Reject
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
