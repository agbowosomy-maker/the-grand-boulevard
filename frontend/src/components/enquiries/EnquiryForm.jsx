
import { useState } from "react";
import { enquiryService } from "../../services/enquiryService";
import "../../styles/enquiry-form.css";

const initialState = {
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  event_date: "",
  event_time: "",
  guest_count: "",
  venue_preference: "undecided",
  venue_address: "",
  budget_amount: "",
  budget_currency: "NGN",
  additional_details: "",
  event_type: "",
  service_style: "undecided",
  menu_preferences: "",
  dietary_requirements: "",
  event_purpose: "",
  setup_preferences: "",
  special_requirements: "",
};

export default function EnquiryForm({ type }) {
  const isCatering = type === "catering";

  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        guest_count: Number(form.guest_count),
        budget_amount: form.budget_amount || null,
        event_time: form.event_time || null,
      };

      // Send only fields relevant to the selected enquiry type.
      const cateringFields = [
        "service_style",
        "menu_preferences",
        "dietary_requirements",
      ];

      const eventFields = [
        "event_purpose",
        "setup_preferences",
        "special_requirements",
      ];

      const fieldsToRemove = isCatering
        ? eventFields
        : cateringFields;

      fieldsToRemove.forEach((field) => delete payload[field]);

      const response = isCatering
        ? await enquiryService.createCateringEnquiry(payload)
        : await enquiryService.createPrivateEventEnquiry(payload);

      setMessage(
        `Your enquiry has been submitted successfully. Reference: #${response.data.id}. Our team will review your request and contact you.`
      );

      setForm(initialState);
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.entries(data)
          .map(([field, errors]) => {
            const message = Array.isArray(errors)
              ? errors.join(" ")
              : String(errors);

            return `${field}: ${message}`;
          })
          .join(" ");

        setError(firstError || "Please check your information.");
      } else {
        setError("Unable to submit your enquiry. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="enquiry-form" onSubmit={handleSubmit}>
      <div className="enquiry-form-heading">
        <span className="eyebrow">LET'S PLAN SOMETHING</span>
        <h2>
          {isCatering
            ? "Tell us about your catering needs"
            : "Tell us about your event"}
        </h2>
        <p>
          Share a few details and our team will get back to you
          to discuss your requirements.
        </p>
      </div>

      {message && (
        <div className="form-message success-message" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="form-message error-message" role="alert">
          {error}
        </div>
      )}

      <div className="form-section">
        <h3>Contact information</h3>

        <div className="form-grid">
          <label>
            Full name *
            <input
              name="contact_name"
              value={form.contact_name}
              onChange={updateField}
              required
              maxLength={150}
            />
          </label>

          <label>
            Email address *
            <input
              type="email"
              name="contact_email"
              value={form.contact_email}
              onChange={updateField}
              required
            />
          </label>

          <label>
            Phone number *
            <input
              type="tel"
              name="contact_phone"
              value={form.contact_phone}
              onChange={updateField}
              required
              maxLength={30}
            />
          </label>
        </div>
      </div>

      <div className="form-section">
        <h3>Event details</h3>

        <div className="form-grid">
          <label>
            Type of event *
            <input
              name="event_type"
              value={form.event_type}
              onChange={updateField}
              placeholder="e.g. Birthday, corporate dinner"
              required
              maxLength={120}
            />
          </label>

          <label>
            Preferred date *
            <input
              type="date"
              name="event_date"
              value={form.event_date}
              onChange={updateField}
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </label>

          <label>
            Preferred time
            <input
              type="time"
              name="event_time"
              value={form.event_time}
              onChange={updateField}
            />
          </label>

          <label>
            Estimated number of guests *
            <input
              type="number"
              name="guest_count"
              value={form.guest_count}
              onChange={updateField}
              min="1"
              max="5000"
              required
            />
          </label>

          <label>
            Preferred venue
            <select
              name="venue_preference"
              value={form.venue_preference}
              onChange={updateField}
            >
              <option value="undecided">Not yet decided</option>
              <option value="restaurant">
                At The Grand Boulevard
              </option>
              <option value="external">External location</option>
            </select>
          </label>

          {form.venue_preference === "external" && (
            <label className="full-width">
              Event location *
              <textarea
                name="venue_address"
                value={form.venue_address}
                onChange={updateField}
                required
                rows="3"
              />
            </label>
          )}
        </div>
      </div>

      {isCatering ? (
        <div className="form-section">
          <h3>Catering requirements</h3>

          <div className="form-grid">
            <label>
              Service style
              <select
                name="service_style"
                value={form.service_style}
                onChange={updateField}
              >
                <option value="undecided">Not yet decided</option>
                <option value="buffet">Buffet</option>
                <option value="plated">Plated service</option>
                <option value="drop_off">Food drop-off</option>
                <option value="staffed">Catering with staff</option>
              </select>
            </label>

            <label>
              Menu preferences
              <textarea
                name="menu_preferences"
                value={form.menu_preferences}
                onChange={updateField}
                rows="3"
              />
            </label>

            <label className="full-width">
              Dietary requirements
              <textarea
                name="dietary_requirements"
                value={form.dietary_requirements}
                onChange={updateField}
                rows="3"
                placeholder="Tell us about any dietary requirements."
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="form-section">
          <h3>Private event requirements</h3>

          <label>
            What are you celebrating or organising?
            <textarea
              name="event_purpose"
              value={form.event_purpose}
              onChange={updateField}
              rows="3"
            />
          </label>

          <label>
            Setup preferences
            <textarea
              name="setup_preferences"
              value={form.setup_preferences}
              onChange={updateField}
              rows="3"
            />
          </label>

          <label>
            Special requirements
            <textarea
              name="special_requirements"
              value={form.special_requirements}
              onChange={updateField}
              rows="3"
            />
          </label>
        </div>
      )}

      <div className="form-section">
        <h3>Budget and additional information</h3>

        <div className="form-grid">
          <label>
            Estimated budget
            <input
              type="number"
              name="budget_amount"
              value={form.budget_amount}
              onChange={updateField}
              min="0"
              step="0.01"
              placeholder="Optional"
            />
          </label>

          <label>
            Budget currency
            <select
              name="budget_currency"
              value={form.budget_currency}
              onChange={updateField}
            >
              <option value="NGN">NGN</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <label className="full-width">
            Anything else we should know?
            <textarea
              name="additional_details"
              value={form.additional_details}
              onChange={updateField}
              rows="4"
            />
          </label>
        </div>
      </div>

      <p className="enquiry-disclaimer">
        Submitting this form is a request for information and
        availability. It does not confirm a booking or require payment.
        Our team will contact you to discuss the next steps.
      </p>

      <button
        type="submit"
        className="enquiry-submit"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit enquiry"}
      </button>
    </form>
  );
}
