
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { getOrder } from "../services/orderService";

import "../styles/order-confirmation.css";

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export default function OrderConfirmationPage() {
  const { reference } = useParams();
  const location = useLocation();

  const [order, setOrder] = useState(
    location.state?.order ?? null
  );

  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState("");

  useEffect(() => {
    if (order) return;

    let active = true;

    async function loadOrder() {
      try {
        const data = await getOrder(reference);

        if (active) {
          setOrder(data);
        }
      } catch {
        if (active) {
          setError(
            "We could not retrieve this order. Please check your account order history."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [reference, order]);

  if (loading) {
    return (
      <main className="confirmation-page">
        <p>Loading your order confirmation...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="confirmation-page">
        <h1>Order confirmation unavailable</h1>
        <p>{error || "We could not find this order."}</p>
        <Link to="/account/orders">
          View your orders
        </Link>
      </main>
    );
  }

  return (
    <main className="confirmation-page">
      <section className="confirmation-content">

        <div className="confirmation-success">
          <span className="confirmation-check">✓</span>

          <span className="confirmation-eyebrow">
            THE GRAND BOULEVARD
          </span>

          <h1>Thank you for your order.</h1>

          <p>
            Your order has been received and is awaiting
            restaurant confirmation.
          </p>
        </div>

        <div className="confirmation-reference">
          <span>YOUR ORDER REFERENCE</span>
          <strong>{order.reference}</strong>
          <small>
            Keep this reference for your records.
          </small>
        </div>

        <div className="confirmation-details">
          <div>
            <span>Order Status</span>
            <strong>{order.status.replaceAll("_", " ")}</strong>
          </div>

          <div>
            <span>Payment</span>
            <strong>
              {order.payment_method.replaceAll("_", " ")}
            </strong>
          </div>

          <div>
            <span>Fulfilment</span>
            <strong>
              {order.fulfilment_method}
            </strong>
          </div>

          <div>
            <span>Payment Status</span>
            <strong>{order.payment_status}</strong>
          </div>
        </div>

        <section className="confirmation-items">
          <h2>Order Summary</h2>

          {order.items.map((item) => (
            <div className="confirmation-item" key={item.id}>
              <div>
                <strong>{item.food_name}</strong>
                <small>Quantity: {item.quantity}</small>
              </div>

              <span>{formatNaira(item.line_total)}</span>
            </div>
          ))}

          <div className="confirmation-total-row">
            <span>Subtotal</span>
            <strong>{formatNaira(order.subtotal)}</strong>
          </div>

          <div className="confirmation-total-row">
            <span>Delivery Fee</span>
            <strong>{formatNaira(order.delivery_fee)}</strong>
          </div>

          <div className="confirmation-grand-total">
            <span>Total Amount</span>
            <strong>{formatNaira(order.total_amount)}</strong>
          </div>
        </section>

        {order.fulfilment_method === "delivery" && (
          <section className="confirmation-delivery">
            <h2>Delivery Address</h2>
            <p>{order.delivery_address}</p>
            <p>{order.delivery_city}</p>
          </section>
        )}

        <div className="confirmation-actions">
          <Link to="/account/orders">
            View My Orders
          </Link>

          <Link to="/menu">
            Continue Exploring
          </Link>
        </div>

      </section>
    </main>
  );
}
