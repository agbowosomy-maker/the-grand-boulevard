function ContactSection({ restaurant }) {
    if (!restaurant) {
        return null;
    }

    return (
        <section className="contact-section section-padding">
            <div>
                <span>COME FIND US</span>
                <h2>We would love to see you.</h2>
            </div>

            <div className="contact-details">
                {restaurant.address && (
                    <p>
                        <strong>Address</strong>
                        {restaurant.address}
                    </p>
                )}

                {restaurant.phone && (
                    <p>
                        <strong>Phone</strong>
                        {restaurant.phone}
                    </p>
                )}

                {restaurant.email && (
                    <p>
                        <strong>Email</strong>
                        {restaurant.email}
                    </p>
                )}

                {restaurant.opening_hours && (
                    <p>
                        <strong>Opening hours</strong>
                        {restaurant.opening_hours}
                    </p>
                )}
            </div>
        </section>
    );
}

export default ContactSection;