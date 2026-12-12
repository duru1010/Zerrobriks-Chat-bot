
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
  customerGrowth: GrowthItem[];
  propertyStatus: DistributionItem[];
  propertyCategory: DistributionItem[];
};

const COLORS = [
  "#731311",
  "#C5A04D",
  "#9B4940",
  "#D9B96E",
  "#B77A70",
  "#80603A",
  "#A85C42",
];

const tooltipStyle = {
  backgroundColor: "#ffffff",
  border: "1px solid #eee4dc",
  borderRadius: "10px",
  padding: "10px",
  boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
};

function EmptyChart({
  message,
}: {
  message: string;
}) {
  return (
    <div className="admin-chart-empty">
      <span>◎</span>
      <p>{message}</p>
    </div>
  );
}

function DistributionChart({
  data,
  emptyMessage,
}: {
  data: DistributionItem[];
  emptyMessage: string;
}) {
  const hasData = data.some(item => item.value > 0);

  if (!hasData) {
    return <EmptyChart message={emptyMessage} />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="38%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          stroke="none"
          isAnimationActive={true}
          animationBegin={100}
          animationDuration={1400}
          animationEasing="ease-out"
        >
          {data.map((entry, index) => (
            <Cell
              key={`${entry.name}-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>

        <Tooltip contentStyle={tooltipStyle} />

        <Legend
          layout="vertical"
          align="right"
          verticalAlign="middle"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{
            fontSize: "11px",
            lineHeight: "25px",
            paddingRight: "5px",
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default function DashboardCharts({
  databaseDistribution,
  monthlyCustomers,
  customerGrowth,
  propertyStatus,
  propertyCategory,
}: Props) {
  const hasCustomers = monthlyCustomers.some(
    item => item.count > 0
  );

  const hasGrowth = customerGrowth.some(
    item => item.customers > 0
  );

  return (
    <div className="admin-charts-grid">

      {/* 1. DATABASE DISTRIBUTION */}

      <article className="admin-chart-card">
        <div className="admin-chart-heading">
          <div>
            <span className="admin-chart-subtitle">
              DATABASE ANALYTICS
            </span>

            <h3>Database Distribution</h3>

            <p>Records across admin modules</p>
          </div>

          <span className="admin-chart-icon">◉</span>
        </div>

        <div className="admin-chart-area">
          <DistributionChart
            data={databaseDistribution}
            emptyMessage="No database records available yet."
          />
        </div>
      </article>

      {/* 2. CUSTOMER GROWTH */}

      <article className="admin-chart-card">
        <div className="admin-chart-heading">
          <div>
            <span className="admin-chart-subtitle">
              CUSTOMER ANALYTICS
            </span>

            <h3>Customer Growth</h3>

            <p>Cumulative registered customers</p>
          </div>

          <span className="admin-chart-icon">↗</span>
        </div>

        <div className="admin-chart-area">
          {hasGrowth ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={customerGrowth}
                margin={{
                  top: 15,
                  right: 15,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eee5dc"
                />

                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#85756c",
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#85756c",
                  }}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Line
                  type="monotone"
                  dataKey="customers"
                  name="Customers"
                  stroke="#731311"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#C5A04D",
                    stroke: "#731311",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 7 }}
                  isAnimationActive={true}
                  animationBegin={100}
                  animationDuration={1600}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart
              message="Customer growth data is not available."
            />
          )}
        </div>
      </article>

      {/* 3. MONTHLY CUSTOMER REGISTRATIONS */}

      <article className="admin-chart-card">
        <div className="admin-chart-heading">
          <div>
            <span className="admin-chart-subtitle">
              REGISTRATION ANALYTICS
            </span>

            <h3>Monthly Registrations</h3>

            <p>New customers registered each month</p>
          </div>

          <span className="admin-chart-icon">♙</span>
        </div>

        <div className="admin-chart-area">
          {hasCustomers ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyCustomers}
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

                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#85756c",
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#85756c",
                  }}
                />

                <Tooltip contentStyle={tooltipStyle} />

                <Bar
                  dataKey="count"
                  name="New Customers"
                  fill="#C5A04D"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                  isAnimationActive={true}
                  animationBegin={150}
                  animationDuration={1400}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart
              message="No new customer registrations in these months."
            />
          )}
        </div>
      </article>

      {/* 4. PROPERTY STATUS DISTRIBUTION */}

      

    </div>
  );
}
