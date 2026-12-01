
import { Link } from "react-router-dom";

export default function RecentOrders({ orders = [] }) {
  return (
    <section className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">LATEST ACTIVITY</span>
          <h2>Recent orders</h2>
        </div>

        <Link to="/admin/orders">View all</Link>
      </div>

      {orders.length === 0 ? (
        <p className="dashboard-empty">
          No orders have been placed yet.
        </p>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.reference}</td>
                  <td>{order.customer}</td>
                  <td>
                    {Number(order.total_amount).toLocaleString(
                      "en-GB"
                    )}
                  </td>
                  <td>
                    <span className="order-status">
                      {order.status.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td>
                    {new Date(order.created_at).toLocaleDateString(
                      "en-GB"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
