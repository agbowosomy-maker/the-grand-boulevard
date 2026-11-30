
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";

import "../styles/checkout.css";

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

function getErrorMessage(error) {
  const data = error.response?.data;

  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data === "string") {
    return data;
  }

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(" ")
        : typeof messages === "string"
          ? messages
          : JSON.stringify(messages);

      return `${field.replaceAll("_", " ")}: ${message}`;
    })
    .join(" ");
}

export default function CheckoutPage() {
  const navigate = useNavigate();

  const {
    items,
    subtotal,
    clearCart,
  } = useCart();

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    fulfilment_method: "delivery",
    delivery_address: "",
    delivery_city: "",
    delivery_instructions: "",
    payment_method: "cash_on_delivery",
    customer_notes: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isDelivery =
    formData.fulfilment_method === "delivery";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => {
      const updated = {
        ...current,
        [name]: value,
      };

      if (name === "fulfilment_method") {
        updated.payment_method =
          value === "delivery"
            ? "cash_on_delivery"
            : "cash_on_pickup";

        if (value === "pickup") {
          updated.delivery_address = "";
          updated.delivery_city = "";
          updated.delivery_instructions = "";
        }
      }

      return updated;
    });

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (items.length === 0) {
      setError("Your basket is empty.");
      return;
    }

    setSubmitting(true);
    setError("");

    const orderData = {
      ...formData,

      items: items.map((item) => ({
        food_id: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      const order = await createOrder(orderData);

      // Only clear the cart after Django confirms the order.
      clearCart();

      navigate(
        `/order-confirmation/${order.reference}`,
        {
          replace: true,
          state: { order },
        }
      );

    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <h1>Your basket is empty.</h1>
          <p>Add some meals before proceeding to checkout.</p>

          <Link to="/menu" className="checkout-button">
            Explore the menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-heading">
        <span className="checkout-eyebrow">
          THE GRAND BOULEVARD
        </span>

        <h1>Complete your order.</h1>

        <p>
          A few details and your meal will be on its way.
        </p>
      </div>

      <form
        className="checkout-layout"
        onSubmit={handleSubmit}
      >
        <section className="checkout-form-section">

          <div className="checkout-section">
            <h2>Contact Information</h2>

            <div className="checkout-field">
              <label htmlFor="customer_name">
                Full Name
              </label>

              <input
                id="customer_name"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Enter your full name"
                maxLength={150}
                required
              />
            </div>

            <div className="checkout-field">
              <label htmlFor="customer_email">
                Email Address
              </label>

              <input
                id="customer_email"
                name="customer_email"
                type="email"
                value={formData.customer_email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="checkout-field">
              <label htmlFor="customer_phone">
                Phone Number
              </label>

              <input
                id="customer_phone"
                name="customer_phone"
                type="tel"
                value={formData.customer_phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                maxLength={30}
                required
              />
            </div>
          </div>

          <div className="checkout-section">
            <h2>How would you like your order?</h2>

            <div className="checkout-choice-group">

              <label className="checkout-choice">
                <input
                  type="radio"
                  name="fulfilment_method"
                  value="delivery"
                  checked={isDelivery}
                  onChange={handleChange}
                />

                <span>
                  <strong>Home Delivery</strong>
                  <small>
                    Have your order delivered to your address.
                  </small>
                </span>
              </label>

              <label className="checkout-choice">
                <input
                  type="radio"
                  name="fulfilment_method"
                  value="pickup"
                  checked={!isDelivery}
                  onChange={handleChange}
                />

                <span>
                  <strong>Collection / Pickup</strong>
                  <small>
                    Collect your order from the restaurant.
                  </small>
                </span>
              </label>

            </div>
          </div>

          {isDelivery && (
            <div className="checkout-section">
              <h2>Delivery Details</h2>

              <div className="checkout-field">
                <label htmlFor="delivery_address">
                  Delivery Address
                </label>

                <textarea
                  id="delivery_address"
                  name="delivery_address"
                  value={formData.delivery_address}
                  onChange={handleChange}
                  placeholder="House number, street and area"
                  rows={3}
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="delivery_city">
                  City
                </label>

                <input
                  id="delivery_city"
                  name="delivery_city"
                  value={formData.delivery_city}
                  onChange={handleChange}
                  placeholder="Enter your city"
                  maxLength={100}
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="delivery_instructions">
                  Delivery Instructions (Optional)
                </label>

                <textarea
                  id="delivery_instructions"
                  name="delivery_instructions"
                  value={formData.delivery_instructions}
                  onChange={handleChange}
                  placeholder="Any useful directions for the delivery?"
                  rows={2}
                />
              </div>
            </div>
          )}

          <div className="checkout-section">
            <h2>Payment Method</h2>

            <div className="checkout-payment">
              <label className="checkout-choice">
                <input
                  type="radio"
                  name="payment_method"
                  value={
                    isDelivery
                      ? "cash_on_delivery"
                      : "cash_on_pickup"
                  }
                  checked
                  readOnly
                />

                <span>
                  <strong>
                    {isDelivery
                      ? "Cash on Delivery"
                      : "Cash on Pickup"}
                  </strong>

                  <small>
                    Pay when you receive or collect your order.
                  </small>
                </span>
              </label>
            </div>
          </div>

          <div className="checkout-section">
            <h2>Additional Notes</h2>

            <div className="checkout-field">
              <label htmlFor="customer_notes">
                Notes for the Restaurant (Optional)
              </label>

              <textarea
                id="customer_notes"
                name="customer_notes"
                value={formData.customer_notes}
                onChange={handleChange}
                placeholder="Anything else we should know?"
                rows={3}
              />
            </div>
          </div>

          {error && (
            <div className="checkout-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="checkout-button checkout-submit"
            disabled={submitting || items.length === 0}
          >
            {submitting
              ? "Placing your order..."
              : "Place Order"}
          </button>

          <Link to="/cart" className="checkout-back-link">
            Return to basket
          </Link>
        </section>

        <aside className="checkout-summary">
          <h2>Your Order</h2>

          <div className="checkout-summary-items">
            {items.map((item) => (
              <div
                className="checkout-summary-item"
                key={item.id}
              >
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    Quantity: {item.quantity}
                  </small>
                </div>

                <span>
                  {formatNaira(
                    item.unitPrice * item.quantity
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="checkout-summary-row">
            <span>Subtotal</span>
            <strong>{formatNaira(subtotal)}</strong>
          </div>

          <div className="checkout-summary-row">
            <span>Delivery Fee</span>
            <span>
              {isDelivery
                ? "Confirmed by server"
                : formatNaira(0)}
            </span>
          </div>

          <div className="checkout-summary-total">
            <span>Final Total</span>
            <strong>
              {isDelivery
                ? "Calculated on submission"
                : formatNaira(subtotal)}
            </strong>
          </div>

          <p>
            Your final order total will be calculated and
            confirmed securely by the restaurant system.
          </p>
        </aside>
      </form>
    </main>
  );
}
