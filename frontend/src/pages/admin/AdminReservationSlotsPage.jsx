
import { useEffect, useState } from "react";

import {
  getAdminReservationSlots,
  createReservationSlot,
  updateReservationSlot,
} from "../../services/reservationService";

import "../../styles/admin-reservations.css";

export default function AdminReservationSlotsPage() {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    date: "",
    time: "",
    capacity: 10,
    is_open: true,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadSlots() {
    try {
      const data = await getAdminReservationSlots();
      setSlots(data.results ?? data);
    } catch {
      setError("Unable to load reservation slots.");
    } finally {
      setLoading(false);
    }
  }
useEffect(() => {
  const fetchSlots = async () => {
    // move your getSlots() and setState logic here
  };

  fetchSlots();
}, []);


  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await createReservationSlot({
        ...form,
        capacity: Number(form.capacity),
      });

      setForm({
        date: "",
        time: "",
        capacity: 10,
        is_open: true,
      });

      await loadSlots();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
        data?.date?.[0] ||
        data?.non_field_errors?.[0] ||
        "Unable to create this reservation slot."
      );
    }
  }

  async function toggleSlot(slot) {
    try {
      await updateReservationSlot(slot.id, {
        is_open: !slot.is_open,
      });

      await loadSlots();
    } catch {
      setError("Unable to update this slot.");
    }
  }

  return (
    <main className="admin-reservations">
      <header>
        <span>THE GRAND BOULEVARD / ADMINISTRATION</span>
        <h1>Reservation availability</h1>
        <p>Create and manage the dates and times customers can book.</p>
      </header>

      <form
        className="admin-slot-form"
        onSubmit={handleSubmit}
      >
        <h2>Create a reservation slot</h2>

        <label>
          Date
          <input
            type="date"
            value={form.date}
            onChange={(event) =>
              setForm({ ...form, date: event.target.value })
            }
            required
          />
        </label>

        <label>
          Time
          <input
            type="time"
            value={form.time}
            onChange={(event) =>
              setForm({ ...form, time: event.target.value })
            }
            required
          />
        </label>

        <label>
          Guest capacity
          <input
            type="number"
            min="1"
            value={form.capacity}
            onChange={(event) =>
              setForm({ ...form, capacity: event.target.value })
            }
            required
          />
        </label>

        <button type="submit">Create slot</button>
      </form>

      {error && <p role="alert">{error}</p>}

      <section className="admin-slot-list">
        <h2>Existing slots</h2>

        {loading ? (
          <p>Loading slots...</p>
        ) : slots.length === 0 ? (
          <p>No reservation slots have been created.</p>
        ) : (
          slots.map((slot) => (
            <article className="admin-slot-item" key={slot.id}>
              <div>
                <strong>{slot.date}</strong>
                <span>{slot.time.slice(0, 5)}</span>
                <small>Capacity: {slot.capacity}</small>
              </div>

              <button
                type="button"
                onClick={() => toggleSlot(slot)}
              >
                {slot.is_open ? "Close slot" : "Open slot"}
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
