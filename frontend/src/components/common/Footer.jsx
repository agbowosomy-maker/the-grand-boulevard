import { Link } from "react-router-dom";
import "../../styles/footer.css";

function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-main">
                <div className="footer-brand">
                    <h2>The Grand Boulevard</h2>
                    <p>Good food. Good company. Good times.</p>
                </div>

                <div className="footer-column">
                    <h3>Explore</h3>
                    <Link to="/">Home</Link>
                    <Link to="/menu">Our Menu</Link>
                    <Link to="/about">Our Story</Link>
                    <Link to="/reservations">Reservations</Link>
                </div>

                <div className="footer-column">
                    <h3>Services</h3>
                    <Link to="/catering">Catering</Link>
                    <Link to="/private-events">Private Events</Link>
                    <Link to="/contact">Contact</Link>
                </div>

                <div className="footer-column">
                    <h3>Account</h3>
                    <Link to="/account">My Account</Link>
                    <Link to="/cart">Shopping Bag</Link>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© {new Date().getFullYear()} The Grand Boulevard.</p>
                <p>Good food. Good company. Good times.</p>
            </div>
        </footer>
    );
}

export default Footer;