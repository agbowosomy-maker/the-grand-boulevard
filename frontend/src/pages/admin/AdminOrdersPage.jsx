
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getAdminOrders,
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

function getOrders(data) {
  return Array.isArray(data) ? data : data.results || [];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fulfilmentFilter, setFulfilmentFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  async function loadOrders() {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminOrders({
        search,
        status: statusFilter,
        fulfilment: fulfilmentFilter,
      });

      setOrders(getOrders(data));
    } catch {
      setError("Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }
useEffect(() => {
    const fetchOrders = async () => {
      
    };

    fetchOrders();
}, [search, statusFilter, fulfilmentFilter]);


  const handleStatusChange = async (reference, newStatus) => {
    setUpdating(reference);
    setError("");

    try {
      const updatedOrder = await updateOrderStatus(
        reference,
        newStatus
      );

      setOrders((current) =>
        current.map((order) =>
          order.reference === reference
            ? updatedOrder
            : order
        )
      );
    } catch (requestError) {
      const message =
        requestError.response?.data?.status?.[0] ||
        requestError.response?.data?.detail ||
        "The order status could not be updated.";

      setError(message);
      await loadOrders();
    } finally {
      setUpdating("");
    }
  };

  return (
    <main className="admin-orders-page">
      <header className="admin-orders-heading">
        <div>
          <span>THE GRAND BOULEVARD / ADMINISTRATION</span>
          <h1>Order Management</h1>
          <p>Review and manage customer orders.</p>
        </div>
      </header>

      <section className="admin-order-filters">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search reference or customer..."
          aria-label="Search orders"
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>

          {statusOptions.map((status) => (
            <option value={status} key={status}>
              {status.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={fulfilmentFilter}
          onChange={(event) =>
            setFulfilmentFilter(event.target.value)
          }
          aria-label="Filter by fulfilment"
        >
          <option value="">All fulfilment methods</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </select>
      </section>

      {error && (
        <div className="admin-orders-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="admin-orders-empty">
          No orders match your search.
        </div>
      ) : (
        <section className="admin-orders-list">
          {orders.map((order) => (
            <article
              className="admin-order"
              key={order.reference}
            >
              <div className="admin-order-header">
                <div>
                  <span>ORDER REFERENCE</span>
                  <strong>{order.reference}</strong>
                </div>

                <span className={`order-status status-${order.status}`}>
                  {order.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="admin-order-information">
                <div>
                  <span>Customer</span>
                  <strong>{order.customer_name}</strong>
                  <small>{order.customer_email}</small>
                  <small>{order.customer_phone}</small>
                </div>

                <div>
                  <span>Fulfilment</span>
                  <strong>{order.fulfilment_method}</strong>
                  {order.delivery_city && (
                    <small>{order.delivery_city}</small>
                  )}
                </div>

                <div>
                  <span>Payment</span>
                  <strong>
                    {order.payment_method.replaceAll("_", " ")}
                  </strong>
                  <small>
                    {order.payment_status}
                  </small>
                </div>

                <div>
                  <span>Total</span>
                  <strong>{formatNaira(order.total_amount)}</strong>
                </div>
              </div>

              <details className="admin-order-items">
                <summary>View order items</summary>

                {order.items.map((item) => (
                  <div key={item.id}>
                    <span>
                      {item.food_name} × {item.quantity}
                    </span>

                    <strong>
                      {formatNaira(item.line_total)}
                    </strong>
                  </div>
                ))}
              </details>

              <div className="admin-order-actions">
                <label>
                  Update order status

                  <select
                    value={order.status}
                    disabled={updating === order.reference}
                    onChange={(event) =>
                      handleStatusChange(
                        order.reference,
                        event.target.value
                      )
                    }
                  >
                    {statusOptions.map((status) => (
                      <option value={status} key={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </label>

                <Link
                  to={`/admin/orders/${order.reference}`}
                >
                  View full order
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
