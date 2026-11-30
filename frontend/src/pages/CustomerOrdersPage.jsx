
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCustomerOrders } from "../services/orderService";
import "../styles/customer-orders.css";

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getOrders(data) {
  return Array.isArray(data) ? data : data.results || [];
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const data = await getCustomerOrders();

        if (active) {
          setOrders(getOrders(data));
        }
      } catch {
        if (active) {
          setError("We could not load your orders.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="customer-orders-page">
        <p>Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className="customer-orders-page">
      <header className="customer-orders-heading">
        <span>THE GRAND BOULEVARD</span>
        <h1>Your Orders</h1>
        <p>Keep track of your meals and previous orders.</p>
      </header>

      {error && (
        <p className="orders-error" role="alert">
          {error}
        </p>
      )}

      {!error && orders.length === 0 && (
        <section className="orders-empty">
          <h2>No orders yet.</h2>
          <p>
            When you place an order, you will find its details here.
          </p>
          <Link to="/menu">Explore the menu</Link>
        </section>
      )}

      <section className="orders-list">
        {orders.map((order) => (
          <article
            className="customer-order"
            key={order.reference}
          >
            <div className="customer-order-top">
              <div>
                <span>ORDER REFERENCE</span>
                <strong>{order.reference}</strong>
              </div>

              <span
                className={`order-status status-${order.status}`}
              >
                {order.status.replaceAll("_", " ")}
              </span>
            </div>

            <div className="customer-order-details">
              <div>
                <span>Placed</span>
                <strong>{formatDate(order.created_at)}</strong>
              </div>

              <div>
                <span>Items</span>
                <strong>
                  {order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}
                </strong>
              </div>

              <div>
                <span>Fulfilment</span>
                <strong>{order.fulfilment_method}</strong>
              </div>

              <div>
                <span>Total</span>
                <strong>{formatNaira(order.total_amount)}</strong>
              </div>
            </div>

            <div className="customer-order-actions">
              <Link
                to={`/account/orders/${order.reference}`}
              >
                View order and track progress
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
