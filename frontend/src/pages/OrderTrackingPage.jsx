
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getOrder,
  cancelOrder,
} from "../services/orderService";

import "../styles/order-tracking.css";

const statusLabels = {
  pending: "Order received",
  confirmed: "Order confirmed",
  preparing: "Being prepared",
  ready_for_pickup: "Ready for collection",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const progressStatuses = [
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
  "delivered",
];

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

export default function OrderTrackingPage() {
  const { reference } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  async function loadOrder() {
    try {
      const data = await getOrder(reference);
      setOrder(data);
      setError("");
    } catch {
      setError(
        "We could not find this order or you do not have permission to view it."
      );
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchOrder() {
      try {
        const data = await getOrder(reference);

        if (active) {
          setOrder(data);
        }
      } catch {
        if (active) {
          setError(
            "We could not find this order or you do not have permission to view it."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchOrder();

    return () => {
      active = false;
    };
  }, [reference]);

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");

    try {
      await cancelOrder(reference);
      await loadOrder();
    } catch (requestError) {
      const message =
        requestError.response?.data?.detail ||
        "We could not cancel this order.";

      setError(message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="order-tracking-page">
        <p>Loading order details...</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="order-tracking-page">
        <h1>Order unavailable</h1>
        <p>{error}</p>
        <Link to="/account/orders">Back to my orders</Link>
      </main>
    );
  }

  const isCancelled = order.status === "cancelled";
  const isCompleted = order.status === "delivered";

  const visibleStatuses =
    order.fulfilment_method === "pickup"
      ? [
          "pending",
          "confirmed",
          "preparing",
          "ready_for_pickup",
          "delivered",
        ]
      : progressStatuses.filter(
          (status) => status !== "ready_for_pickup"
        );

  const currentIndex = visibleStatuses.indexOf(order.status);

  return (
    <main className="order-tracking-page">
      <header className="tracking-heading">
        <span>THE GRAND BOULEVARD</span>
        <h1>Order Tracking</h1>
        <p>Reference: {order.reference}</p>
      </header>

      {error && (
        <div className="tracking-error" role="alert">
          {error}
        </div>
      )}

      <section className="tracking-status">
        <span>YOUR ORDER STATUS</span>

        <h2>
          {statusLabels[order.status] || order.status}
        </h2>

        <p>
          {isCancelled
            ? "This order has been cancelled."
            : isCompleted
              ? "Your order has been completed."
              : "We will update your order as it progresses."}
        </p>
      </section>

      {!isCancelled && (
        <section className="tracking-timeline">
          <h2>Order Progress</h2>

          {visibleStatuses.map((status, index) => {
            const historyEntry = order.status_history?.find(
              (entry) => entry.new_status === status
            );

            const isReached =
              currentIndex >= 0 && index <= currentIndex;

            return (
              <div
                className={`tracking-step ${isReached ? "reached" : ""}`}
                key={status}
              >
                <div className="tracking-step-marker">
                  {isReached ? "✓" : index + 1}
                </div>

                <div className="tracking-step-content">
                  <strong>{statusLabels[status]}</strong>

                  {historyEntry && (
                    <small>
                      {formatDate(historyEntry.created_at)}
                    </small>
                  )}

                  {historyEntry?.note && (
                    <p>{historyEntry.note}</p>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {isCancelled && (
        <section className="tracking-cancelled">
          <h2>Order Cancelled</h2>
          {order.status_history
            ?.filter((entry) => entry.new_status === "cancelled")
            .map((entry, index) => (
              <p key={index}>
                {formatDate(entry.created_at)}
                {entry.note ? ` — ${entry.note}` : ""}
              </p>
            ))}
        </section>
      )}

      <section className="tracking-order-items">
        <h2>Order Summary</h2>

        {order.items.map((item) => (
          <div className="tracking-item" key={item.id}>
            <div>
              <strong>{item.food_name}</strong>
              <small>Quantity: {item.quantity}</small>
            </div>

            <span>{formatNaira(item.line_total)}</span>
          </div>
        ))}

        <div className="tracking-total">
          <span>Total</span>
          <strong>{formatNaira(order.total_amount)}</strong>
        </div>
      </section>

      {order.status === "pending" && (
        <button
          type="button"
          className="tracking-cancel-button"
          onClick={handleCancel}
          disabled={cancelling}
        >
          {cancelling ? "Cancelling..." : "Cancel Order"}
        </button>
      )}

      <Link
        to="/account/orders"
        className="tracking-back-link"
      >
        Back to my orders
      </Link>
    </main>
  );
}
