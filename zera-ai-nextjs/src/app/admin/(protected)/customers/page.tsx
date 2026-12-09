
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Customer = {
  _id: string;
  name: string;
  mobile: string;
  language: string;
  createdAt: string;
  conversationCount: number;
  latestMessage: {
    role: string;
    content: string;
    timestamp: string;
  } | null;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        search,
      });

      const response = await fetch(
        `/api/admin/customers?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load customers.");
      }

      setCustomers(data.customers);
      setTotal(data.pagination.total);
      setTotalPages(Math.max(1, data.pagination.totalPages));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CUSTOMER MANAGEMENT</p>
          <h1>Customers</h1>
          <p>Manage customers registered through ZERA AI.</p>
        </div>

        <button
          onClick={fetchCustomers}
          className="admin-quick-link"
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <section className="admin-stats-grid">
        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span>Total Customers</span>
            <span className="admin-stat-icon">♙</span>
          </div>
          <strong>{total.toLocaleString("en-IN")}</strong>
          <small>MongoDB records</small>
        </article>
      </section>

      <section className="admin-quick-section">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2>Customer Master</h2>

          <input
            type="search"
            placeholder="Search name or mobile..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 sm:max-w-sm"
          />
        </div>

        {loading ? (
          <p className="py-10 text-center">Loading customers...</p>
        ) : error ? (
          <p className="py-10 text-center text-red-500">{error}</p>
        ) : customers.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No customers found in MongoDB.
          </p>
        ) : (
          <>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Mobile</th>
                    <th className="p-3">Language</th>
                    <th className="p-3">Conversations</th>
                    <th className="p-3">Registered</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id} className="border-t">
                      <td className="p-3 font-semibold">
                        {customer.name || "Unknown"}
                      </td>

                      <td className="p-3">
                        {customer.mobile || "Not available"}
                      </td>

                      <td className="p-3">
                        {customer.language || "English"}
                      </td>

                      <td className="p-3">
                        {customer.conversationCount}
                      </td>

                      <td className="p-3">
                        {customer.createdAt
                          ? new Date(customer.createdAt).toLocaleDateString(
                              "en-IN"
                            )
                          : "—"}
                      </td>

                      <td className="p-3">
                        <Link
                          href={`/admin/conversations?customerId=${customer._id}`}
                          className="font-semibold text-blue-600 hover:underline"
                        >
                          View Chats →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-slate-500">
                Page {page} of {totalPages} · {total} customers
              </span>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border px-4 py-2 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border px-4 py-2 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
