import { Link } from "react-router-dom";

const services = [
    {
        number: "01",
        title: "Dine In",
        description: "Settle in, take your time and enjoy a meal with us.",
        link: "/reservations",
        linkText: "Reserve a table",
    },
    {
        number: "02",
        title: "Takeaway & Delivery",
        description: "Enjoy your favourites wherever you feel most comfortable.",
        link: "/menu",
        linkText: "Explore the menu",
    },
    {
        number: "03",
        title: "Catering",
        description: "Food and catering arrangements for your next gathering.",
        link: "/catering",
        linkText: "Enquire about catering",
    },
    {
        number: "04",
        title: "Private Events",
        description: "Make room for celebrations, occasions and private gatherings.",
        link: "/private-events",
        linkText: "Plan your event",
    },
];

function Services() {
    return (
        <section className="services-section section-padding">
            <div className="section-heading">
                <span>HOW WE WELCOME YOU</span>
                <h2>Good food, your way.</h2>
            </div>

            <div className="services-grid">
                {services.map((service) => (
                    <article className="service-item" key={service.number}>
                        <span className="service-number">{service.number}</span>
                        <h3>{service.title}</h3>
                        <p>{service.description}</p>

                        <Link to={service.link}>
                            {service.linkText} →
                        </Link>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Services;