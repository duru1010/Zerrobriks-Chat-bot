
"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

// Separate types for different charts

type DistributionItem = {
  name: string;
  value: number;
};

type MonthlyItem = {
  month: string;
  count: number;
};

type GrowthItem = {
  month: string;
  customers: number;
};

type Props = {
  databaseDistribution: DistributionItem[];
  monthlyCustomers: MonthlyItem[];
  monthlyProperties: MonthlyItem[];
  customerGrowth: GrowthItem[];
};

const COLORS = [
  "#731311",
  "#C5A04D",
  "#9B4940",
  "#D9B96E",
  "#B77A70",
  "#80603A",
];

export default function DashboardCharts({
  databaseDistribution,
  monthlyCustomers,
  monthlyProperties,
  customerGrowth,
}: Props) {
  return (
    <div className="admin-charts-grid">

      {/* PIE CHART */}

      <article className="admin-chart-card">
        <div className="admin-chart-heading">
          <div>
            <h3>Database Distribution</h3>
            <p>Records across admin modules</p>
          </div>
          <span className="admin-chart-icon">◉</span>
        </div>

        <div className="admin-chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={databaseDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
              >
                {databaseDistribution.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* BAR CHART - MONTHLY PROPERTIES */}

      <article className="admin-chart-card">
        <div className="admin-chart-heading">
          <div>
            <h3>Monthly Listings</h3>
            <p>Property records created each month</p>
          </div>
          <span className="admin-chart-icon">▥</span>
        </div>

        <div className="admin-chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyProperties}
              margin={{
                top: 15,
                right: 10,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eee5dc"
              />

              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Properties"
                fill="#731311"
                radius={[6, 6, 0, 0]}
                barSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* LINE CHART - CUSTOMER GROWTH */}

      <article className="admin-chart-card admin-chart-wide">
        <div className="admin-chart-heading">
          <div>
            <h3>Customer Growth</h3>
            <p>Cumulative registered customers over six months</p>
          </div>
          <span className="admin-chart-icon">↗</span>
        </div>

        <div className="admin-chart-area admin-chart-line-area">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={customerGrowth}
              margin={{
                top: 15,
                right: 20,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eee5dc"
              />

              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="customers"
                name="Customers"
                stroke="#731311"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: "#C5A04D",
                  stroke: "#731311",
                  strokeWidth: 2,
                }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* MONTHLY CUSTOMER REGISTRATIONS */}

      <article className="admin-chart-card admin-chart-wide">
        <div className="admin-chart-heading">
          <div>
            <h3>Monthly Customer Registrations</h3>
            <p>New customers registered each month</p>
          </div>
          <span className="admin-chart-icon">♙</span>
        </div>

        <div className="admin-chart-area admin-chart-line-area">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyCustomers}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eee5dc"
              />

              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="New Customers"
                fill="#C5A04D"
                radius={[6, 6, 0, 0]}
                barSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

    </div>
  );
}
