
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getAdminOrder,
  updateOrderStatus,
} from "../../services/orderService";

import "../../styles/admin-orders.css";

const statusOptions = [
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
  "delivered",
  "cancelled",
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

export default function AdminOrderDetailPage() {
  const { reference } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      try {
        const data = await getAdminOrder(reference);

        if (active) setOrder(data);
      } catch {
        if (active) {
          setError("Unable to retrieve this order.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [reference]);

  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;

    setSaving(true);
    setError("");

    try {
      const updated = await updateOrderStatus(
        reference,
        newStatus
      );

      setOrder(updated);
    } catch (requestError) {
      setError(
        requestError.response?.data?.status?.[0] ||
        requestError.response?.data?.detail ||
        "The status could not be updated."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="admin-orders-page">
        Loading order...
      </main>
    );
  }

  if (!order) {
    return (
      <main className="admin-orders-page">
        <h1>Order unavailable</h1>
        <p>{error}</p>
        <Link to="/admin/orders">Back to orders</Link>
      </main>
    );
  }

  return (
    <main className="admin-orders-page">
      <Link to="/admin/orders">
        ← Back to all orders
      </Link>

      <header className="admin-orders-heading">
        <span>THE GRAND BOULEVARD / ORDER DETAILS</span>
        <h1>Order Details</h1>
        <p>{order.reference}</p>
      </header>

      {error && (
        <div className="admin-orders-error" role="alert">
          {error}
        </div>
      )}

      <section className="admin-order">
        <h2>Customer Information</h2>
        <p>{order.customer_name}</p>
        <p>{order.customer_email}</p>
        <p>{order.customer_phone}</p>

        <hr />

        <h2>Fulfilment Information</h2>
        <p>{order.fulfilment_method}</p>

        {order.fulfilment_method === "delivery" && (
          <>
            <p>{order.delivery_address}</p>
            <p>{order.delivery_city}</p>
            {order.delivery_instructions && (
              <p>{order.delivery_instructions}</p>
            )}
          </>
        )}

        <hr />

        <h2>Payment Information</h2>
        <p>
          Method: {order.payment_method.replaceAll("_", " ")}
        </p>
        <p>
          Payment status: {order.payment_status}
        </p>

        <hr />

        <h2>Items</h2>

        {order.items.map((item) => (
          <div className="admin-order-items" key={item.id}>
            <div>
              {item.food_name} × {item.quantity}
            </div>
            <strong>{formatNaira(item.line_total)}</strong>
          </div>
        ))}

        <p>Subtotal: {formatNaira(order.subtotal)}</p>
        <p>Delivery: {formatNaira(order.delivery_fee)}</p>
        <h2>Total: {formatNaira(order.total_amount)}</h2>

        {order.customer_notes && (
          <>
            <hr />
            <h2>Customer Notes</h2>
            <p>{order.customer_notes}</p>
          </>
        )}

        <hr />

        <h2>Manage Status</h2>

        <label>
          Current status: {order.status.replaceAll("_", " ")}

          <select
            value={order.status}
            onChange={handleStatusChange}
            disabled={saving}
          >
            {statusOptions.map((status) => (
              <option value={status} key={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>

        {saving && <p>Saving status...</p>}
      </section>

      <section className="admin-order">
        <h2>Status History</h2>

        {order.status_history?.length ? (
          order.status_history.map((entry, index) => (
            <div key={`${entry.created_at}-${index}`}>
              <strong>
                {entry.new_status.replaceAll("_", " ")}
              </strong>
              <p>{entry.note}</p>
              <small>
                {formatDate(entry.created_at)} · {entry.changed_by_name}
              </small>
            </div>
          ))
        ) : (
          <p>No status history is available.</p>
        )}
      </section>
    </main>
  );
}
