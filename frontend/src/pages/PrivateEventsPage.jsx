
import EnquiryForm from "../components/enquiries/EnquiryForm";
import "../styles/service-pages.css";

export default function PrivateEventsPage() {
  return (
    <main className="service-page">
      <section className="service-hero events-hero">
        <div className="service-hero-content">
          <span className="eyebrow">PRIVATE EVENTS</span>
          <h1>Make room for a good occasion.</h1>
          <p>
            Planning a birthday, special dinner or private gathering?
            Let's talk about making it happen at The Grand Boulevard.
          </p>
          <a href="#event-enquiry" className="service-cta">
            Discuss your event
          </a>
        </div>
      </section>

      <section className="service-intro">
        <span className="eyebrow">YOUR OCCASION, OUR SPACE</span>
        <h2>A place to get together.</h2>
        <p>
          Share your preferred date, guest numbers and event ideas.
          Our team will review your request and get in touch about
          availability and possible arrangements.
        </p>
      </section>

      <section id="event-enquiry" className="service-form-section">
        <EnquiryForm type="private-events" />
      </section>
    </main>
  );
}
