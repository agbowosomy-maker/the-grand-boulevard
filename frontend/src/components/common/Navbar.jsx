import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "../../context/CartContext";
import "../../styles/navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { cartCount } = useCart();

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="site-header">
            <nav className="navbar">
                <Link to="/" className="brand" onClick={closeMenu}>
                    <span className="brand-name">The Grand Boulevard</span>
                    <span className="brand-caption">GOOD FOOD. GOOD COMPANY.</span>
                </Link>

                <button
                    className="mobile-menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>

                <div className={`nav-links ${menuOpen ? "open" : ""}`}>
                    <NavLink to="/" onClick={closeMenu}>Home</NavLink>
                    <NavLink to="/menu" onClick={closeMenu}>Our Menu</NavLink>
                    <NavLink to="/about" onClick={closeMenu}>Our Story</NavLink>
                    <NavLink to="/reservations" onClick={closeMenu}>Reservations</NavLink>
                    <NavLink to="/catering" onClick={closeMenu}>Catering</NavLink>
                    <NavLink to="/private-events" onClick={closeMenu}>Private Events</NavLink>
                    <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
                </div>

                <div className="nav-actions">
                    <Link to="/account" className="account-link">
                        My Account
                    </Link>
                    <NavLink to="/account/enquiries" className="account-link" onClick={closeMenu}>
                        My Enquiries
                    </NavLink>

                    <Link
                        to="/cart"
                        className="cart-link navbar-cart-link"
                        aria-label="Shopping cart"
                    >
                        <ShoppingBag size={19} />
                        <span>Basket</span>
                        <span className="navbar-cart-count">{cartCount}</span>
                    </Link>
                </div>
            </nav>

            {/* Administrator navigation */}
            <nav className="navbar admin-navbar">
                <span className="admin-navbar-label">Admin</span>
                <NavLink to="/admin/enquiries/catering" onClick={closeMenu}>
                    Catering Enquiries
                </NavLink>
                <NavLink to="/admin/enquiries/private-events" onClick={closeMenu}>
                    Private Event Enquiries
                </NavLink>
            </nav>
        </header>
    );
}

export default Navbar;