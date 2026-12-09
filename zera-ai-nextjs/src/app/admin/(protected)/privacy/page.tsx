
"use client";

import { useCallback, useEffect, useState } from "react";

type AuditRecord = {
  _id: string;
  action: string;
  description?: string;
  actor?: string;
  targetType?: string;
  targetId?: string;
  createdAt: string;
};

type PrivacyData = {
  overview: {
    totalCustomers: number;
    totalConversations: number;
    totalRequirements: number;
    totalAuditLogs: number;
  };
  auditLogs: AuditRecord[];
};

const emptyData: PrivacyData = {
  overview: {
    totalCustomers: 0,
    totalConversations: 0,
    totalRequirements: 0,
    totalAuditLogs: 0,
  },
  auditLogs: [],
};

export default function PrivacyPage() {
  const [data, setData] = useState<PrivacyData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const fetchPrivacy = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        search,
        action: actionFilter,
      });

      const response = await fetch(
        `/api/admin/privacy?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to load privacy records.");
      }

      setData(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search, actionFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchPrivacy, 300);
    return () => clearTimeout(timer);
  }, [fetchPrivacy]);

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">SECURITY & COMPLIANCE</p>
          <h1>Privacy & Audit</h1>
          <p>Review customer data records and administrative activity.</p>
        </div>

        <button
          onClick={fetchPrivacy}
          disabled={loading}
          className="admin-quick-link"
        >
          ↻ Refresh
        </button>
      </div>

      <section className="admin-stats-grid">
        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Customers</span>
            <span className="admin-stat-icon">♙</span>
          </div>
          <strong>{data.overview.totalCustomers}</strong>
          <small>Customer records</small>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Conversations</span>
            <span className="admin-stat-icon">▣</span>
          </div>
          <strong>{data.overview.totalConversations}</strong>
          <small>Conversation records</small>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Requirements</span>
            <span className="admin-stat-icon">▤</span>
          </div>
          <strong>{data.overview.totalRequirements}</strong>
          <small>Property lead records</small>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Audit Events</span>
            <span className="admin-stat-icon">◇</span>
          </div>
          <strong>{data.overview.totalAuditLogs}</strong>
          <small>Recorded activities</small>
        </article>
      </section>

      <section className="admin-quick-section mb-5">
        <h2 className="mb-4">Privacy & Data Management</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="admin-stat-icon">♙</span>
              <h3 className="font-bold">Customer Information</h3>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Customer records may contain names, mobile numbers, language
              preferences and registration timestamps.
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="admin-stat-icon">▣</span>
              <h3 className="font-bold">Conversation Information</h3>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Conversation records contain customer and assistant messages,
              session identifiers and timestamps.
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="admin-stat-icon">🔒</span>
              <h3 className="font-bold">Access Protection</h3>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Admin APIs should verify the authenticated admin session before
              returning customer or audit information.
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="admin-stat-icon">◇</span>
              <h3 className="font-bold">Audit Tracking</h3>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Record administrative actions such as creating follow-ups,
              changing lead status and updating knowledge-base content.
            </p>
          </article>
        </div>

        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-bold text-amber-800">
            Privacy configuration notice
          </p>
          <p className="mt-2 text-sm leading-6 text-amber-800">
            This screen is an administrative overview. It does not itself
            implement customer consent, data deletion, data export, retention
            policies or legal compliance. Those require separate verified
            backend workflows.
          </p>
        </div>
      </section>

      <section className="admin-quick-section">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2>Audit Log</h2>
            <p className="mt-1 text-xs text-slate-500">
              Administrative activities recorded by the system.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit activity..."
              className="rounded-lg border px-4 py-3 text-sm"
            />

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border px-4 py-3 text-sm"
            >
              <option value="all">All activities</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="login">Login</option>
            </select>
          </div>
        </div>

        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

        {loading ? (
          <p className="py-10 text-center">Loading audit records...</p>
        ) : data.auditLogs.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No audit records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Description</th>
                  <th>Admin</th>
                  <th>Target</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {data.auditLogs.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold capitalize text-violet-700">
                        {record.action}
                      </span>
                    </td>
                    <td>{record.description || "—"}</td>
                    <td>{record.actor || "System"}</td>
                    <td>
                      {record.targetType || "—"}
                      {record.targetId && (
                        <p className="mt-1 max-w-32 truncate text-xs text-slate-400">
                          {record.targetId}
                        </p>
                      )}
                    </td>
                    <td>
                      {new Date(record.createdAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
