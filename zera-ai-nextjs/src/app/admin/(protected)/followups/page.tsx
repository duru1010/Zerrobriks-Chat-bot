
"use client";

import { useCallback, useEffect, useState } from "react";

type Followup = {
  _id: string;
  customerName?: string;
  mobile?: string;
  customerId?: string;
  sessionId?: string;
  title: string;
  notes?: string;
  followupDate: string;
  status: "pending" | "completed" | "cancelled";
  createdAt?: string;
};

export default function FollowupsPage() {
  const [items, setItems] = useState<Followup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    title: "",
    notes: "",
    followupDate: "",
  });

  const fetchFollowups = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        search,
        status: filter,
      });

      const response = await fetch(
        `/api/admin/followups?${params}`,
        { credentials: "include", cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load follow-ups.");
      }

      setItems(data.followups || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    const timer = setTimeout(fetchFollowups, 300);
    return () => clearTimeout(timer);
  }, [fetchFollowups]);

  async function createFollowup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/admin/followups", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to create follow-up.");
      }

      setForm({
        customerName: "",
        mobile: "",
        title: "",
        notes: "",
        followupDate: "",
      });

      setSuccess("Follow-up created successfully.");
      await fetchFollowups();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: Followup["status"]) {
    try {
      setError("");
      setSuccess("");

      const response = await fetch("/api/admin/followups", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to update follow-up.");
      }

      setSuccess("Follow-up status updated.");
      await fetchFollowups();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  const pending = items.filter((item) => item.status === "pending").length;
  const completed = items.filter((item) => item.status === "completed").length;

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CUSTOMER RELATIONSHIP MANAGEMENT</p>
          <h1>Follow-ups</h1>
          <p>Schedule and manage customer follow-up activities.</p>
        </div>

        <button
          onClick={fetchFollowups}
          disabled={loading}
          className="admin-quick-link"
        >
          ↻ Refresh
        </button>
      </div>

      <section className="admin-stats-grid">
        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Total Follow-ups</span>
            <span className="admin-stat-icon">◷</span>
          </div>
          <strong>{items.length}</strong>
          <small>All records</small>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Pending</span>
            <span className="admin-stat-icon">⌛</span>
          </div>
          <strong>{pending}</strong>
          <small>Awaiting action</small>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Completed</span>
            <span className="admin-stat-icon">✓</span>
          </div>
          <strong>{completed}</strong>
          <small>Successfully completed</small>
        </article>
      </section>

      <section className="admin-quick-section mb-5">
        <h2 className="mb-5">Create Follow-up</h2>

        <form onSubmit={createFollowup} className="grid gap-4 md:grid-cols-2">
          <input
            required
            placeholder="Customer name"
            value={form.customerName}
            onChange={(e) =>
              setForm({ ...form, customerName: e.target.value })
            }
            className="rounded-lg border px-4 py-3 text-sm"
          />

          <input
            placeholder="Mobile number"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            className="rounded-lg border px-4 py-3 text-sm"
          />

          <input
            required
            placeholder="Follow-up title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border px-4 py-3 text-sm"
          />

          <input
            required
            type="datetime-local"
            value={form.followupDate}
            onChange={(e) =>
              setForm({ ...form, followupDate: e.target.value })
            }
            className="rounded-lg border px-4 py-3 text-sm"
          />

          <textarea
            placeholder="Notes or next action..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="min-h-24 rounded-lg border px-4 py-3 text-sm md:col-span-2"
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50 md:col-span-2"
          >
            {saving ? "Creating..." : "+ Create Follow-up"}
          </button>
        </form>
      </section>

      <section className="admin-quick-section">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2>Follow-up Records</h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              placeholder="Search customer or mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border px-4 py-3 text-sm"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border px-4 py-3 text-sm"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}
        {success && <p className="mb-4 text-sm text-green-600">{success}</p>}

        {loading ? (
          <p className="py-10 text-center">Loading follow-ups...</p>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No follow-ups found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Follow-up</th>
                  <th>Scheduled date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.customerName || "Unknown"}</strong>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.mobile || "No mobile"}
                      </p>
                    </td>
                    <td>
                      <strong>{item.title}</strong>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.notes || "No notes"}
                      </p>
                    </td>
                    <td>
                      {new Date(item.followupDate).toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                        {item.status}
                      </span>
                    </td>
                    <td>
                      {item.status === "pending" ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateStatus(item._id, "completed")}
                            className="font-semibold text-green-600"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => updateStatus(item._id, "cancelled")}
                            className="font-semibold text-red-500"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">No action</span>
                      )}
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
