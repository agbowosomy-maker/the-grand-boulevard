
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#28382C",
  "#9A6045",
  "#C5A58B",
  "#D9CEB9",
  "#49382D",
  "#A4A99A",
  "#B67A65",
];

export default function OrderStatusChart({ data = [] }) {
  const chartData = data.map((item) => ({
    name: item.status.replaceAll("_", " "),
    value: Number(item.total),
  }));

  return (
    <section className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">ORDERS</span>
          <h2>Order status</h2>
        </div>
      </div>

      {chartData.length === 0 ? (
        <p className="dashboard-empty">
          No order activity yet.
        </p>
      ) : (
        <div className="dashboard-chart dashboard-chart-pie">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={3}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
