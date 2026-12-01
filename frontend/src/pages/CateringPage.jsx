
import EnquiryForm from "../components/enquiries/EnquiryForm";
import "../styles/service-pages.css";

export default function CateringPage() {
  return (
    <main className="service-page">
      <section className="service-hero catering-hero">
        <div className="service-hero-content">
          <span className="eyebrow">THE GRAND BOULEVARD</span>
          <h1>Good food brings everyone together.</h1>
          <p>
            From family celebrations to corporate gatherings,
            let us help take care of the food.
          </p>
          <a href="#catering-enquiry" className="service-cta">
            Plan your catering
          </a>
        </div>
      </section>

      <section className="service-intro">
        <span className="eyebrow">CATERING SERVICES</span>
        <h2>Food made for sharing.</h2>
        <p>
          Tell us about your occasion, the number of guests and
          the kind of food you have in mind. Our team will work
          with you to discuss a suitable catering arrangement.
        </p>
      </section>

      <section id="catering-enquiry" className="service-form-section">
        <EnquiryForm type="catering" />
      </section>
    </main>
  );
}
