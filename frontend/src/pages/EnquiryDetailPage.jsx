import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { enquiryService } from "../services/enquiryService";
import "../styles/my-enquiries.css";

const statusLabels = {
  submitted: "Submitted",
  reviewing: "Under review",
  awaiting_customer: "Awaiting your response",
  quoted: "Quotation provided",
  accepted: "Accepted - awaiting final confirmation",
  declined: "Declined",
  closed: "Closed",
  cancelled: "Cancelled",
};

export default function EnquiryDetailPage() {
  const { type, id } = useParams();

  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Reusable fetch helper for event handlers (like handleCancel)
  const fetchEnquiry = useCallback(async () => {
    const response =
      type === "catering"
        ? await enquiryService.getCateringEnquiry(id)
        : await enquiryService.getPrivateEventEnquiry(id);

    setEnquiry(response.data);
  }, [type, id]);

  // Initial load & route param changes
  useEffect(() => {
    let ignore = false;

    const loadInitialEnquiry = async () => {
      try {
        const response =
          type === "catering"
            ? await enquiryService.getCateringEnquiry(id)
            : await enquiryService.getPrivateEventEnquiry(id);

        if (!ignore) {
          setEnquiry(response.data);
          setError("");
        }
      } catch {
        if (!ignore) {
          setError("We could not find this enquiry.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialEnquiry();

    return () => {
      ignore = true;
    };
  }, [type, id]);

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this enquiry?"
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");

    try {
      await enquiryService.cancelEnquiry(type, id);
      await fetchEnquiry();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "This enquiry could not be cancelled."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <p>Loading enquiry...</p>;
  if (error && !enquiry) return <p>{error}</p>;
  if (!enquiry) return <p>Enquiry not found.</p>;

  const canCancel = [
    "submitted",
    "reviewing",
    "awaiting_customer",
    "quoted",
  ].includes(enquiry.status);

  return (
    <main className="enquiry-detail-page">
      <span className="eyebrow">ENQUIRY #{enquiry.id}</span>
      <h1>{enquiry.event_type}</h1>

      <p>
        Status:{" "}
        <strong>{statusLabels[enquiry.status] ?? enquiry.status}</strong>
      </p>

      <dl>
        <dt>Event date</dt>
        <dd>{enquiry.event_date}</dd>

        <dt>Preferred time</dt>
        <dd>{enquiry.event_time || "Not specified"}</dd>

        <dt>Number of guests</dt>
        <dd>{enquiry.guest_count}</dd>

        <dt>Venue</dt>
        <dd>{enquiry.venue_address || enquiry.venue_preference}</dd>

        <dt>Your additional details</dt>
        <dd>{enquiry.additional_details || "None supplied"}</dd>
      </dl>

      {enquiry.customer_response && (
        <section className="restaurant-response">
          <h2>Response from The Grand Boulevard</h2>
          <p>{enquiry.customer_response}</p>

          {enquiry.quoted_amount && (
            <p>
              Quoted amount: {enquiry.quoted_currency}{" "}
              {Number(enquiry.quoted_amount).toLocaleString("en-GB")}
            </p>
          )}
        </section>
      )}

      {error && <p role="alert">{error}</p>}

      {canCancel && (
        <button type="button" onClick={handleCancel} disabled={cancelling}>
          {cancelling ? "Cancelling..." : "Cancel enquiry"}
        </button>
      )}

      <p className="enquiry-detail-disclaimer">
        An enquiry is not a confirmed booking. Please wait for direct
        confirmation from the restaurant before making arrangements based on
        availability.
      </p>
    </main>
  );
}
