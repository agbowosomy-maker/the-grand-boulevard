import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAvailableSlots,
  createReservation,
} from "../services/reservationService";

import "../styles/reservations.css";


export default function ReservationPage() {
  const navigate = useNavigate();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const minimumReservationDate = new Date(
    tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);

  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [guestCount, setGuestCount] = useState(2);

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    special_requests: "",
  });

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!date) return;

    let active = true;

    async function loadSlots() {
      setLoadingSlots(true);
      setError("");
      setSelectedSlot("");

      try {
        const data = await getAvailableSlots(date);
        const results = data.results ?? data;

        if (active) {
          setSlots(results);
        }
      } catch {
        if (active) {
          setError("Unable to load available reservation times.");
          setSlots([]);
        }
      } finally {
        if (active) {
          setLoadingSlots(false);
        }
      }
    }

    loadSlots();

    return () => {
      active = false;
    };
  }, [date]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!selectedSlot) {
      setError("Please choose an available reservation time.");
      return;
    }

    setSubmitting(true);

    try {
      const reservation = await createReservation({
        ...form,
        slot: Number(selectedSlot),
        guest_count: Number(guestCount),
      });

      navigate(
        `/account/reservations/${reservation.reference}`,
        { state: { reservation } }
      );
    } catch (err) {
      const data = err.response?.data;

      const message =
        data?.detail ||
        data?.guest_count?.[0] ||
        data?.slot?.[0] ||
        data?.customer_name?.[0] ||
        "Your reservation could not be submitted.";

      setError(
        typeof message === "string"
          ? message
          : "Please check your reservation details."
      );

      try {
        const refreshed = await getAvailableSlots(date);
        setSlots(refreshed.results ?? refreshed);
      } catch {
        // The original booking error remains visible.
      }
    } finally {
      setSubmitting(false);
    }
  }

  const selected = slots.find(
    (slot) => String(slot.id) === selectedSlot
  );

  return (
    <main className="reservation-page">
      <section className="reservation-hero">
        <span className="reservation-eyebrow">
          THE GRAND BOULEVARD
        </span>

        <h1>Make a reservation.</h1>

        <p>
          Choose a date and time, tell us how many guests
          will be joining you, and we will take care of the rest.
        </p>
      </section>

      <section className="reservation-content">
        <form
          className="reservation-form"
          onSubmit={handleSubmit}
        >
          <div className="reservation-section-heading">
            <span>01</span>
            <div>
              <h2>Your visit</h2>
              <p>Choose when you would like to dine with us.</p>
            </div>
          </div>

          <label>
            Reservation date
            <input
              type="date"
              value={date}
              min={minimumReservationDate}
              onChange={(event) => {
                const nextDate = event.target.value;
                setDate(nextDate);
                if (!nextDate) {
                  setSlots([]);
                  setSelectedSlot("");
                }
              }}
              required
            />
          </label>

          <label>
            Number of guests
            <input
              type="number"
              min="1"
              value={guestCount}
              onChange={(event) =>
                setGuestCount(event.target.value)
              }
              required
            />
          </label>

          <div className="reservation-slots">
            <h3>Available times</h3>

            {loadingSlots && <p>Loading available times...</p>}

            {!loadingSlots && date && slots.length === 0 && (
              <p>No available slots were found for this date.</p>
            )}

            {!date && (
              <p>Select a date to view available times.</p>
            )}

            <div className="reservation-slot-grid">
              {slots
                .filter((slot) => slot.available_covers > 0)
                .map((slot) => (
                  <button
                    type="button"
                    key={slot.id}
                    className={
                      selectedSlot === String(slot.id)
                        ? "reservation-slot selected"
                        : "reservation-slot"
                    }
                    onClick={() =>
                      setSelectedSlot(String(slot.id))
                    }
                  >
                    <strong>{slot.time.slice(0, 5)}</strong>
                    <small>
                      {slot.available_covers} places available
                    </small>
                  </button>
                ))}
            </div>

            {selected && guestCount > selected.available_covers && (
              <p className="reservation-error">
                This slot does not have enough remaining capacity.
              </p>
            )}
          </div>

          <div className="reservation-section-heading">
            <span>02</span>
            <div>
              <h2>Your details</h2>
              <p>How can we contact you about your booking?</p>
            </div>
          </div>

          <label>
            Full name
            <input
              name="customer_name"
              value={form.customer_name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email address
            <input
              type="email"
              name="customer_email"
              value={form.customer_email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Phone number
            <input
              type="tel"
              name="customer_phone"
              value={form.customer_phone}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Special requests
            <textarea
              name="special_requests"
              value={form.special_requests}
              onChange={handleChange}
              rows="4"
              placeholder="Let us know about any special requests."
            />
          </label>

          {error && (
            <p className="reservation-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="reservation-submit"
            type="submit"
            disabled={
              submitting ||
              !selectedSlot ||
              !selected ||
              Number(guestCount) < 1 ||
              Number(guestCount) > selected.available_covers
            }
          >
            {submitting ? "Submitting..." : "Request reservation"}
          </button>

          <p className="reservation-note">
            Your reservation will remain requested until the
            restaurant confirms it.
          </p>
        </form>
      </section>
    </main>
  );
}
