function Testimonials({ testimonials = [] }) {
    if (!testimonials.length) {
        return null;
    }

    return (
        <section className="testimonials-section section-padding">
            <div className="section-heading">
                <span>FROM OUR GUESTS</span>
                <h2>Good words travel.</h2>
            </div>

            <div className="testimonials-grid">
                {testimonials.map((testimonial) => (
                    <article key={testimonial.id} className="testimonial">
                        <div className="testimonial-rating" aria-label={`${testimonial.rating} out of 5 stars`}>
                            {"★".repeat(testimonial.rating)}
                        </div>

                        <blockquote>
                            “{testimonial.message}”
                        </blockquote>

                        <p>{testimonial.customer_name}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Testimonials;