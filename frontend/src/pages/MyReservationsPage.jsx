
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyReservations,
} from "../services/reservationService";

import "../styles/reservations.css";

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReservations() {
      try {
        const data = await getMyReservations();
        setReservations(data.results ?? data);
      } catch {
        setError("Unable to load your reservations.");
      } finally {
        setLoading(false);
      }
    }

    loadReservations();
  }, []);

  if (loading) return <p>Loading your reservations...</p>;

  return (
    <main className="my-reservations-page">
      <header>
        <span className="reservation-eyebrow">
          YOUR ACCOUNT
        </span>
        <h1>Your reservations</h1>
        <p>Keep track of your upcoming visits.</p>
      </header>

      {error && <p className="reservation-error">{error}</p>}

      {!error && reservations.length === 0 && (
        <div className="reservation-empty">
          <h2>No reservations yet</h2>
          <p>Your upcoming bookings will appear here.</p>
          <Link to="/reservations">Make a reservation</Link>
        </div>
      )}

      <div className="reservation-history">
        {reservations.map((reservation) => (
          <article
            className="reservation-history-item"
            key={reservation.reference}
          >
            <div>
              <span className={`reservation-status status-${reservation.status}`}>
                {reservation.status.replaceAll("_", " ")}
              </span>

              <h2>
                {reservation.slot.date} at{" "}
                {reservation.slot.time.slice(0, 5)}
              </h2>

              <p>
                {reservation.guest_count} guest(s)
              </p>

              <small>
                Reference: {reservation.reference}
              </small>
            </div>

            <Link
              to={`/account/reservations/${reservation.reference}`}
            >
              View reservation
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
