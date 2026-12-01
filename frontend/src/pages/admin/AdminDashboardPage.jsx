import { useEffect, useState } from "react";
import {
  AlertCircle,
  ShoppingBag,
  Users,
  Utensils,
  CalendarDays,
  ClipboardList,
  PartyPopper,
} from "lucide-react";

import dashboardService from "../../services/dashboardService";

import StatCard from "../../components/admin/StatCard";
import RevenueChart from "../../components/admin/RevenueChart";
import OrderStatusChart from "../../components/admin/OrderStatusChart";
import RecentOrders from "../../components/admin/RecentOrders";
import PopularFoodItems from "../../components/admin/PopularFoodItems";
import RecentReservations from "../../components/admin/RecentReservations";

import "../../styles/admin-dashboard.css";

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response =
          await dashboardService.getDashboard(days);

        if (active) {
          setData(response.data);
        }
      } catch {
        if (active) {
          setError(
            "Unable to load dashboard information. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [days]);

  if (loading && !data) {
    return (
      <main className="admin-dashboard">
        <p className="dashboard-state">Loading dashboard...</p>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="admin-dashboard">
        <div className="dashboard-error">
          <AlertCircle size={22} />
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setDays((current) => current)}
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const { overview, revenue, revenue_trend } = data;

  return (
    <main className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            THE GRAND BOULEVARD / ADMINISTRATION
          </span>

          <h1>Overview</h1>

          <p>
            A clear view of your restaurant's operations and performance.
          </p>
        </div>

        <label className="dashboard-period">
          Reporting period

          <select
            value={days}
            onChange={(event) =>
              setDays(Number(event.target.value))
            }
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 12 months</option>
          </select>
        </label>
      </header>

      {error && (
        <p className="dashboard-inline-error" role="alert">
          {error}
        </p>
      )}

      <section className="dashboard-stats">
        <StatCard
          label="Total orders"
          value={overview.total_orders}
          description={`${overview.today_orders} placed today`}
          icon={<ShoppingBag size={19} />}
        />

        <StatCard
          label="Customers"
          value={overview.total_customers}
          description="Registered customers"
          icon={<Users size={19} />}
        />

        <StatCard
          label="Food items"
          value={overview.total_food_items}
          description={`${overview.active_food_items} currently active`}
          icon={<Utensils size={19} />}
        />

        <StatCard
          label="Reservations"
          value={overview.total_reservations}
          description="All recorded reservations"
          icon={<CalendarDays size={19} />}
        />
      </section>

      <section className="dashboard-revenue-summary">
        <div>
          <span>Recognised revenue</span>
          <strong>
            NGN{" "}
            {Number(revenue.total_revenue).toLocaleString(
              "en-GB",
              { minimumFractionDigits: 2 }
            )}
          </strong>
          <small>
            From {revenue.revenue_orders} paid and delivered orders
          </small>
        </div>

        <div>
          <span>Average order value</span>
          <strong>
            NGN{" "}
            {Number(revenue.average_order_value).toLocaleString(
              "en-GB",
              { minimumFractionDigits: 2 }
            )}
          </strong>
          <small>For the selected reporting period</small>
        </div>

        <div>
          <span>Orders in period</span>
          <strong>{overview.period_orders}</strong>
          <small>Orders created in the selected period</small>
        </div>
      </section>

      <section className="dashboard-main-grid">
        <RevenueChart data={revenue_trend} />
        <OrderStatusChart data={data.order_statuses} />
      </section>

      <section className="dashboard-main-grid dashboard-lower-grid">
        <RecentOrders orders={data.recent_orders} />
        <PopularFoodItems items={data.popular_food_items} />
      </section>

      {/* 👇 ADDED THIS NEW SECTION HERE 👇 */}
      <section className="dashboard-main-grid">
        <RecentReservations
          reservations={data.recent_reservations}
        />

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">RESERVATIONS</span>
              <h2>Reservation status</h2>
            </div>
          </div>

          {data.reservation_statuses.length === 0 ? (
            <p className="dashboard-empty">
              No reservation activity yet.
            </p>
          ) : (
            <div className="popular-food-list">
              {data.reservation_statuses.map((item) => (
                <article className="popular-food-row" key={item.status}>
                  <div className="popular-food-info">
                    <strong>
                      {item.status.replaceAll("_", " ")}
                    </strong>
                  </div>
                  <strong>{item.total}</strong>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
      {/* 👆 END OF NEW SECTION 👆 */}

      <section className="dashboard-stats dashboard-secondary-stats">
        <StatCard
          label="Pending orders"
          value={overview.pending_orders}
          description="Awaiting further processing"
          icon={<ClipboardList size={19} />}
        />

        <StatCard
          label="Completed orders"
          value={overview.completed_orders}
          description="Delivered orders"
          icon={<ShoppingBag size={19} />}
        />

        <StatCard
          label="Catering enquiries"
          value={data.enquiries.catering.total}
          description={`${data.enquiries.catering.active} active enquiries`}
          icon={<Utensils size={19} />}
        />

        <StatCard
          label="Private events"
          value={data.enquiries.private_events.total}
          description={`${data.enquiries.private_events.active} active enquiries`}
          icon={<PartyPopper size={19} />}
        />
      </section>
    </main>
  );
}