
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

export default function MyEnquiriesPage() {
  const [catering, setCatering] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEnquiries = async () => {
      try {
        const [cateringResponse, eventsResponse] =
          await Promise.all([
            enquiryService.getCateringEnquiries(),
            enquiryService.getPrivateEventEnquiries(),
          ]);

        setCatering(
          cateringResponse.data.results ?? cateringResponse.data
        );

        setEvents(
          eventsResponse.data.results ?? eventsResponse.data
        );
      } catch {
        setError("We could not load your enquiries.");
      } finally {
        setLoading(false);
      }
    };

    loadEnquiries();
  }, []);

  const renderEnquiries = (items, type, title) => (
    <section className="my-enquiry-section">
      <h2>{title}</h2>

      {items.length === 0 ? (
        <p className="empty-enquiries">
          You have not submitted any enquiries in this category.
        </p>
      ) : (
        <div className="enquiry-list">
          {items.map((item) => (
            <article className="enquiry-row" key={item.id}>
              <div>
                <span className="enquiry-reference">
                  ENQUIRY #{item.id}
                </span>

                <h3>{item.event_type}</h3>

                <p>
                  {new Date(item.event_date).toLocaleDateString(
                    "en-GB",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </p>
              </div>

              <div className="enquiry-row-status">
                <span className={`status status-${item.status}`}>
                  {statusLabels[item.status] ?? item.status}
                </span>

                <Link
                  to={`/account/enquiries/${type}/${item.id}`}
                >
                  View enquiry
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  if (loading) {
    return <p className="enquiries-state">Loading enquiries...</p>;
  }

  if (error) {
    return <p className="enquiries-state">{error}</p>;
  }

  return (
    <main className="my-enquiries-page">
      <header>
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Your enquiries</h1>
        <p>
          Keep track of your catering requests and private-event plans.
        </p>
      </header>

      {renderEnquiries(catering, "catering", "Catering requests")}
      {renderEnquiries(events, "private-events", "Private events")}
    </main>
  );
}
