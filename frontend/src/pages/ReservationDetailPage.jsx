import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getReservation,
  cancelReservation,
} from "../services/reservationService";

import "../styles/reservations.css";

export default function ReservationDetailPage() {
  const { reference } = useParams();

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchReservation = async () => {
      try {
        const data = await getReservation(reference);
        setReservation(data);
      } catch {
        setError("Unable to load this reservation.");
      } finally {
        setLoading(false);
      }
    };

    fetchReservation();
  }, [reference]);

  async function handleCancel() {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this reservation?"
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");

    try {
      const updated = await cancelReservation(reference);
      setReservation(updated);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "The reservation could not be cancelled."
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <p>Loading reservation...</p>;

  if (!reservation) {
    return (
      <main className="reservation-detail-page">
        <p>{error || "Reservation not found."}</p>
        <Link to="/account/reservations">
          Back to reservations
        </Link>
      </main>
    );
  }

  const canCancel = [
    "requested",
    "confirmed",
  ].includes(reservation.status);

  return (
    <main className="reservation-detail-page">
      <span className="reservation-eyebrow">
        THE GRAND BOULEVARD
      </span>

      <h1>Reservation details</h1>

      <p className={`reservation-status status-${reservation.status}`}>
        {reservation.status.replaceAll("_", " ")}
      </p>

      <section className="reservation-detail-card">
        <p><strong>Reference</strong></p>
        <p>{reservation.reference}</p>

        <p><strong>Date</strong></p>
        <p>{reservation.slot.date}</p>

        <p><strong>Time</strong></p>
        <p>{reservation.slot.time.slice(0, 5)}</p>

        <p><strong>Guests</strong></p>
        <p>{reservation.guest_count}</p>

        <p><strong>Name</strong></p>
        <p>{reservation.customer_name}</p>

        <p><strong>Special requests</strong></p>
        <p>{reservation.special_requests || "None"}</p>
      </section>

      {error && <p className="reservation-error">{error}</p>}

      {canCancel && (
        <button
          className="reservation-cancel"
          onClick={handleCancel}
          disabled={cancelling}
        >
          {cancelling ? "Cancelling..." : "Cancel reservation"}
        </button>
      )}

      <Link to="/account/reservations">
        Back to my reservations
      </Link>
    </main>
  );
}
