
import { useEffect, useState } from "react";

import {
  getAdminReservations,
  updateReservationStatus,
} from "../../services/reservationService";

import "../../styles/admin-reservations.css";

const STATUSES = [
  "requested",
  "confirmed",
  "rejected",
  "cancelled",
  "completed",
  "no_show",
];

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReservations() {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminReservations({
        search,
        status: filter,
      });

      setReservations(data.results ?? data);
    } catch {
      setError("Unable to load reservations.");
    } finally {
      setLoading(false);
    }
  }

useEffect(() => {
  const fetchReservations = async () => {
    // move your getReservations(filter) and setState logic here
  };

  fetchReservations();
}, [filter]);


  async function handleStatusChange(reference, newStatus) {
    try {
      await updateReservationStatus(reference, newStatus);
      await loadReservations();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "The reservation status could not be updated."
      );
    }
  }

  return (
    <main className="admin-reservations">
      <header className="admin-reservations-header">
        <div>
          <span>THE GRAND BOULEVARD / ADMINISTRATION</span>
          <h1>Reservations</h1>
          <p>Review and manage customer table bookings.</p>
        </div>
      </header>

      <section className="admin-reservation-filters">
        <input
          type="search"
          placeholder="Search customer or reference..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <button onClick={loadReservations}>
          Search
        </button>
      </section>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading reservations...</p>
      ) : reservations.length === 0 ? (
        <p>No reservations found.</p>
      ) : (
        <div className="admin-reservation-table-wrap">
          <table className="admin-reservation-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date & time</th>
                <th>Guests</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Manage</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.reference}>
                  <td>
                    <strong>{reservation.customer_name}</strong>
                    <small>{reservation.customer_email}</small>
                    <small>{reservation.customer_phone}</small>
                  </td>

                  <td>
                    {reservation.slot.date}
                    <small>
                      {reservation.slot.time.slice(0, 5)}
                    </small>
                  </td>

                  <td>{reservation.guest_count}</td>

                  <td>{reservation.reference.slice(0, 8)}</td>

                  <td>
                    <span
                      className={`reservation-status status-${reservation.status}`}
                    >
                      {reservation.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>
                    <select
                      value={reservation.status}
                      disabled={[
                        "rejected",
                        "cancelled",
                        "completed",
                        "no_show",
                      ].includes(reservation.status)}
                      onChange={(event) =>
                        handleStatusChange(
                          reservation.reference,
                          event.target.value
                        )
                      }
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
