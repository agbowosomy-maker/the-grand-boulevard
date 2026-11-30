import { Link } from "react-router-dom";

function ReservationBanner() {
    return (
        <section className="reservation-banner section-padding">
            <span>YOUR TABLE IS WAITING</span>

            <h2>
                Make time for
                <br />
                <em>good food.</em>
            </h2>

            <p>
                Planning lunch, dinner or a gathering?
                We would be happy to have you.
            </p>

            <Link to="/reservations" className="button button-light">
                Make a reservation
            </Link>
        </section>
    );
}

export default ReservationBanner;