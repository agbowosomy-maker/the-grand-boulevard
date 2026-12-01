
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function RevenueChart({ data = [] }) {
  const formattedData = data.map((item) => ({
    ...item,
    label: new Date(
      `${item.date}T00:00:00`
    ).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
    revenue: Number(item.revenue || 0),
  }));

  return (
    <section className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">PERFORMANCE</span>
          <h2>Revenue overview</h2>
        </div>
      </div>

      <div className="dashboard-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formattedData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(value) =>
                Number(value).toLocaleString("en-GB")
              }
            />

            <Tooltip
              formatter={(value) => [
                `NGN ${Number(value).toLocaleString("en-GB")}`,
                "Revenue",
              ]}
            />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#9A6045"
              fill="#D9CEB9"
              fillOpacity={0.55}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
