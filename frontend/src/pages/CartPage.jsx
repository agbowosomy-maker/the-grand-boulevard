
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/cart.css";

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function CartPage() {
  const {
    items,
    cartCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <main className="cart-page">
        <div className="cart-empty">
          <span className="cart-eyebrow">YOUR BASKET</span>

          <h1>Your basket is waiting.</h1>

          <p>
            You haven't added anything yet. Explore our menu
            and find something you'd like to enjoy.
          </p>

          <Link to="/menu" className="cart-primary-button">
            Explore the menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <div>
          <span className="cart-eyebrow">THE GRAND BOULEVARD</span>
          <h1>Your Basket</h1>
          <p>
            {cartCount} {cartCount === 1 ? "item" : "items"} in your basket
          </p>
        </div>

        <button
          type="button"
          className="cart-clear-button"
          onClick={clearCart}
        >
          Clear basket
        </button>
      </div>

      <div className="cart-layout">
        <section className="cart-items" aria-label="Basket items">
          {items.map((item) => (
            <article className="cart-item" key={item.id}>
              <div className="cart-item-image">
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div className="cart-image-placeholder">
                    No image
                  </div>
                )}
              </div>

              <div className="cart-item-information">
                <h2>{item.name}</h2>

                <p className="cart-item-price">
                  {formatNaira(item.unitPrice)}
                </p>

                {(!item.isAvailable || !item.isActive) && (
                  <p className="cart-unavailable">
                    This meal may no longer be available.
                    Please remove it before checkout.
                  </p>
                )}

                <button
                  type="button"
                  className="cart-remove-button"
                  onClick={() => removeItem(item.id)}
                >
                  Remove
                </button>
              </div>

              <div className="cart-item-controls">
                <div className="cart-quantity-control">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() =>
                      updateQuantity(item.id, item.quantity - 1)
                    }
                  >
                    −
                  </button>

                  <span aria-live="polite">{item.quantity}</span>

                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    disabled={item.quantity >= 99}
                    onClick={() =>
                      updateQuantity(item.id, item.quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <strong className="cart-line-total">
                  {formatNaira(item.unitPrice * item.quantity)}
                </strong>
              </div>
            </article>
          ))}
        </section>

        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="cart-summary-row">
            <span>Items ({cartCount})</span>
            <span>{formatNaira(subtotal)}</span>
          </div>

          <div className="cart-summary-row">
            <span>Delivery</span>
            <span>Calculated at checkout</span>
          </div>

          <div className="cart-summary-divider" />

          <div className="cart-summary-total">
            <span>Subtotal</span>
            <strong>{formatNaira(subtotal)}</strong>
          </div>

          <p className="cart-summary-note">
            Delivery charges and the final payable amount
            will be confirmed during checkout.
          </p>

          <Link
            to="/checkout"
            className="cart-primary-button cart-checkout-button"
          >
            Continue to checkout
          </Link>

          <Link to="/menu" className="cart-continue-link">
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
