
"use client";

import { useCallback, useEffect, useState } from "react";

type Analytics = {
  totals: {
    customers: number;
    conversations: number;
    requirements: number;
    openLeads: number;
    completedLeads: number;
    followups: number;
    pendingFollowups: number;
  };
  customerGrowth: {
    month: string;
    count: number;
  }[];
  conversationGrowth: {
    month: string;
    count: number;
  }[];
  requirementTypes: {
    type: string;
    count: number;
  }[];
  recentActivity: {
    label: string;
    date: string;
    type: string;
  }[];
};

const emptyAnalytics: Analytics = {
  totals: {
    customers: 0,
    conversations: 0,
    requirements: 0,
    openLeads: 0,
    completedLeads: 0,
    followups: 0,
    pendingFollowups: 0,
  },
  customerGrowth: [],
  conversationGrowth: [],
  requirementTypes: [],
  recentActivity: [],
};

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: string;
}) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-top">
        <span>{label}</span>
        <span className="admin-stat-icon">{icon}</span>
      </div>
      <strong>{value.toLocaleString("en-IN")}</strong>
      <small>Live MongoDB data</small>
    </article>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics>(emptyAnalytics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/analytics", {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to load analytics.");
      }

      setData(result.analytics);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">BUSINESS INTELLIGENCE</p>
          <h1>Analytics & Reports</h1>
          <p>Monitor ZERA AI customer activity and lead performance.</p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="admin-quick-link"
        >
          ↻ Refresh
        </button>
      </div>

      {error && <p className="mb-5 text-red-500">{error}</p>}

      {loading ? (
        <section className="admin-quick-section py-12 text-center">
          Loading analytics...
        </section>
      ) : (
        <>
          <section className="admin-stats-grid">
            <MetricCard
              label="Total Customers"
              value={data.totals.customers}
              icon="♙"
            />
            <MetricCard
              label="Conversations"
              value={data.totals.conversations}
              icon="▣"
            />
            <MetricCard
              label="Requirements"
              value={data.totals.requirements}
              icon="▤"
            />
            <MetricCard
              label="Open Leads"
              value={data.totals.openLeads}
              icon="◷"
            />
            <MetricCard
              label="Completed Leads"
              value={data.totals.completedLeads}
              icon="✓"
            />
            <MetricCard
              label="Pending Follow-ups"
              value={data.totals.pendingFollowups}
              icon="⌛"
            />
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="admin-quick-section">
              <h2>Customer Growth</h2>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Customer registrations by month
              </p>

              {data.customerGrowth.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No customer growth data available.
                </p>
              ) : (
                <div className="space-y-4">
                  {data.customerGrowth.map((item) => {
                    const max = Math.max(
                      ...data.customerGrowth.map((x) => x.count),
                      1
                    );

                    return (
                      <div key={item.month}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span>{item.month}</span>
                          <strong>{item.count}</strong>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-violet-600"
                            style={{
                              width: `${(item.count / max) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="admin-quick-section">
              <h2>Conversation Growth</h2>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Conversations created by month
              </p>

              {data.conversationGrowth.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No conversation growth data available.
                </p>
              ) : (
                <div className="space-y-4">
                  {data.conversationGrowth.map((item) => {
                    const max = Math.max(
                      ...data.conversationGrowth.map((x) => x.count),
                      1
                    );

                    return (
                      <div key={item.month}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span>{item.month}</span>
                          <strong>{item.count}</strong>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{
                              width: `${(item.count / max) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="admin-quick-section">
              <h2>Requirement Breakdown</h2>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Buyer, renter and seller requirements
              </p>

              {data.requirementTypes.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No requirement breakdown available.
                </p>
              ) : (
                <div className="space-y-4">
                  {data.requirementTypes.map((item) => (
                    <div
                      key={item.type}
                      className="flex items-center justify-between rounded-lg bg-slate-50 p-4"
                    >
                      <span className="font-medium capitalize">
                        {item.type}
                      </span>
                      <strong className="text-lg">{item.count}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="admin-quick-section">
              <h2>Lead Performance</h2>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Current lead status overview
              </p>

              <div className="space-y-4">
                <div className="flex justify-between rounded-lg bg-slate-50 p-4">
                  <span>Open leads</span>
                  <strong>{data.totals.openLeads}</strong>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-4">
                  <span>Completed leads</span>
                  <strong>{data.totals.completedLeads}</strong>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-4">
                  <span>All follow-ups</span>
                  <strong>{data.totals.followups}</strong>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-4">
                  <span>Pending follow-ups</span>
                  <strong>{data.totals.pendingFollowups}</strong>
                </div>
              </div>
            </section>
          </div>

          <section className="admin-quick-section mt-5">
            <h2 className="mb-4">Recent Activity</h2>

            {data.recentActivity.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No recent activity available.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Activity</th>
                      <th>Type</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentActivity.map((item, index) => (
                      <tr key={`${item.type}-${index}`}>
                        <td>{item.label}</td>
                        <td>{item.type}</td>
                        <td>
                          {new Date(item.date).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
