
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type LeadStatus = "pending" | "ongoing" | "contacted" | "closed";

type Requirement = {
  _id: string;
  sessionId: string;
  customerId?: string;
  customerName?: string;
  mobile?: string;
  language?: string;
  requirements?: Record<string, unknown>;
  summary?: string;
  status?: string;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "ongoing", label: "Ongoing" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

async function readApiResponse(response: Response) {
  const text = await response.text();

  let data: any;

  try {
    data = JSON.parse(text);
  } catch {
    console.error("API returned a non-JSON response:", {
      status: response.status,
      response: text.slice(0, 500),
    });

    throw new Error(
      `The API returned HTML instead of JSON (HTTP ${response.status}). Check that src/app/api/admin/requirements/route.ts exists and check the terminal for errors.`
    );
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || `Request failed with status ${response.status}.`
    );
  }

  return data;
}

function getTransaction(item: Requirement) {
  const data = item.requirements || {};

  return [
    data.transaction,
    data.intent,
    data.action,
    data.listingType,
    data.purpose,
    data.type,
    item.summary,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getTransactionCategory(item: Requirement) {
  const value = getTransaction(item);

  if (
    value.includes("rent out") ||
    value.includes("rent-out") ||
    value.includes("list for rent") ||
    value.includes("owner wants to rent")
  ) {
    return "rent_out";
  }

  if (
    value.includes("sell") ||
    value.includes("selling") ||
    value.includes("sale")
  ) {
    return "sell";
  }

  if (
    value.includes("buy") ||
    value.includes("purchase") ||
    value.includes("buyer")
  ) {
    return "buy";
  }

  if (
    value.includes("rent") ||
    value.includes("tenant") ||
    value.includes("lease")
  ) {
    return "rent";
  }

  return "other";
}

function getTransactionLabel(item: Requirement) {
  const category = getTransactionCategory(item);

  const labels: Record<string, string> = {
    buy: "Buy",
    rent: "Rent",
    sell: "Sell",
    rent_out: "Rent Out",
    other: "Other",
  };

  return labels[category];
}

function getPropertyName(item: Requirement) {
  const data = item.requirements || {};

  return String(
    data.propertyType ||
      data.property ||
      data.configuration ||
      data.propertyCategory ||
      "Not specified"
  );
}

function normalizeStatus(status?: string): LeadStatus {
  const value = (status || "").toLowerCase();

  if (value === "ongoing") return "ongoing";
  if (value === "contacted") return "contacted";
  if (value === "closed" || value === "completed") return "closed";

  return "pending";
}

function getStatusStyle(status: LeadStatus) {
  switch (status) {
    case "ongoing":
      return "bg-blue-100 text-blue-700";
    case "contacted":
      return "bg-purple-100 text-purple-700";
    case "closed":
      return "bg-green-100 text-green-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

function formatDate(value?: string | Date | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN");
}

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Requirement | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Follow-up states
  const [scheduleId, setScheduleId] = useState("");
  const [followupDate, setFollowupDate] = useState("");
  const [creatingFollowupId, setCreatingFollowupId] = useState("");

  const fetchRequirements = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: "1",
        limit: "100",
        search,
      });

      if (type !== "all") params.set("type", type);
      if (status !== "all") params.set("status", status);

      const response = await fetch(
        `/api/admin/requirements?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await readApiResponse(response);
      const records: Requirement[] = data.requirements || [];

      setRequirements(records);

      setSelected((current) =>
        current
          ? records.find((item) => item._id === current._id) || null
          : null
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load requirements."
      );
    } finally {
      setLoading(false);
    }
  }, [search, type, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequirements();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchRequirements]);

  const counts = useMemo(
    () => ({
      total: requirements.length,
      buy: requirements.filter(
        (item) => getTransactionCategory(item) === "buy"
      ).length,
      rent: requirements.filter(
        (item) => getTransactionCategory(item) === "rent"
      ).length,
      sell: requirements.filter(
        (item) => getTransactionCategory(item) === "sell"
      ).length,
      rentOut: requirements.filter(
        (item) => getTransactionCategory(item) === "rent_out"
      ).length,
      pending: requirements.filter(
        (item) => normalizeStatus(item.status) === "pending"
      ).length,
      ongoing: requirements.filter(
        (item) => normalizeStatus(item.status) === "ongoing"
      ).length,
      closed: requirements.filter(
        (item) => normalizeStatus(item.status) === "closed"
      ).length,
    }),
    [requirements]
  );

  const updateStatus = async (id: string, newStatus: LeadStatus) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await fetch("/api/admin/requirements", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          id,
          status: newStatus,
        }),
      });

      const data = await readApiResponse(response);

      setSuccess(data.message || "Status updated successfully.");

      await fetchRequirements();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // Create follow-up
  const createFollowup = async (item: Requirement) => {
    if (!followupDate) {
      setError("Please select a follow-up date.");
      return;
    }

    try {
      setCreatingFollowupId(item._id);
      setError("");
      setSuccess("");

      const response = await fetch("/api/admin/followups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          customerName: item.customerName || "Unknown Customer",
          mobile: item.mobile || "",
          customerId: item.customerId || "",
          sessionId: item.sessionId,
          title: "Property Requirement Follow-up",
          notes:
            item.summary ||
            JSON.stringify(item.requirements || {}, null, 2),
          followupDate: new Date(
            `${followupDate}T09:00:00`
          ).toISOString(),
        }),
      });

      const data = await readApiResponse(response);

      setSuccess(
        data.message || "Follow-up scheduled successfully."
      );

      setScheduleId("");
      setFollowupDate("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to schedule follow-up."
      );
    } finally {
      setCreatingFollowupId("");
    }
  };

  const statCards = [
    ["Total Requirements", counts.total],
    ["Buyers", counts.buy],
    ["Renters", counts.rent],
    ["Sellers", counts.sell],
    ["Rent Out", counts.rentOut],
    ["Pending", counts.pending],
    ["Ongoing", counts.ongoing],
    ["Closed", counts.closed],
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ZERA AI OPERATIONS</p>
          <h1>Property Requirements</h1>
          <p>Manage all buyer, renter, seller and owner enquiries.</p>
        </div>

        <button
          onClick={fetchRequirements}
          disabled={loading}
          className="admin-quick-link"
        >
          ↻ Refresh
        </button>
      </div>

      <section className="admin-stats-grid">
        {statCards.map(([label, value]) => (
          <article className="admin-stat-card" key={label}>
            <div className="admin-stat-top">
              <span>{label}</span>
              <span className="admin-stat-icon">▤</span>
            </div>
            <strong>{value}</strong>
            <small>Matching MongoDB records</small>
          </article>
        ))}
      </section>

      <section className="admin-quick-section">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2>Requirements Master</h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              placeholder="Search customer, mobile or session..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-sm sm:w-64"
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-3 text-sm"
            >
              <option value="all">All transactions</option>
              <option value="buy">Buy</option>
              <option value="rent">Rent</option>
              <option value="sell">Sell</option>
              <option value="rent_out">Rent Out</option>
              <option value="other">Other</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-3 text-sm"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="ongoing">Ongoing</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="py-5 text-center text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="py-4 text-center text-sm text-green-600">
            {success}
          </p>
        )}

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading requirements...
          </p>
        ) : !error && requirements.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No property requirements found.
          </p>
        ) : !error ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Mobile</th>
                  <th className="p-3">Transaction</th>
                  <th className="p-3">Property</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Created</th>
                  <th className="p-3">Follow-up</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {requirements.map((item) => {
                  const currentStatus = normalizeStatus(item.status);

                  return (
                    <tr key={item._id} className="border-t">
                      <td className="p-3 font-semibold">
                        {item.customerName || "Unknown Customer"}
                      </td>

                      <td className="p-3">
                        {item.mobile || "Not available"}
                      </td>

                      <td className="p-3">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                          {getTransactionLabel(item)}
                        </span>
                      </td>

                      <td className="p-3">
                        {getPropertyName(item)}
                      </td>

                      <td className="p-3">
                        <select
                          value={currentStatus}
                          disabled={updatingId === item._id}
                          onChange={(e) =>
                            updateStatus(
                              item._id,
                              e.target.value as LeadStatus
                            )
                          }
                          className={`rounded-full border-0 px-3 py-2 text-xs font-semibold outline-none disabled:opacity-50 ${getStatusStyle(
                            currentStatus
                          )}`}
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>

                        {updatingId === item._id && (
                          <span className="ml-2 text-xs text-slate-400">
                            Saving...
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        {formatDate(item.createdAt)}
                      </td>

                      {/* FOLLOW-UP COLUMN */}
                      <td className="min-w-[220px] p-3">
                        <select
                          value={
                            scheduleId === item._id ? "schedule" : ""
                          }
                          disabled={creatingFollowupId === item._id}
                          onChange={(e) => {
                            setScheduleId(
                              e.target.value === "schedule"
                                ? item._id
                                : ""
                            );

                            setFollowupDate("");
                            setError("");
                            setSuccess("");
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-[#731311] focus:ring-2 focus:ring-[#731311]/10"
                        >
                          <option value="">Select Follow-up</option>
                          <option value="schedule">
                            Schedule Follow-up
                          </option>
                        </select>

                        {scheduleId === item._id && (
                          <div className="mt-3 space-y-2">
                            <input
                              type="date"
                              value={followupDate}
                              min={getTodayDate()}
                              onChange={(e) =>
                                setFollowupDate(e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-[#731311]"
                            />

                            <button
                              type="button"
                              onClick={() => createFollowup(item)}
                              disabled={
                                !followupDate ||
                                creatingFollowupId === item._id
                              }
                              className="w-full rounded-lg bg-[#731311] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#55100e] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {creatingFollowupId === item._id
                                ? "Saving..."
                                : "Confirm Follow-up"}
                            </button>
                          </div>
                        )}
                      </td>

                      {/* EXISTING ACTION */}
                      <td className="p-3">
                        <button
                          onClick={() => setSelected(item)}
                          className="font-semibold text-blue-600 hover:underline"
                        >
                          View Details →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {/* EXISTING REQUIREMENT DETAILS MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <section
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="admin-eyebrow">REQUIREMENT DETAILS</p>
                <h2 className="text-xl font-bold">
                  {selected.customerName || "Customer"}
                </h2>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg border px-3 py-2"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Mobile</p>
                <p className="font-semibold">
                  {selected.mobile || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Language</p>
                <p className="font-semibold">
                  {selected.language || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Transaction</p>
                <p className="font-semibold">
                  {getTransactionLabel(selected)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Property type</p>
                <p className="font-semibold">
                  {getPropertyName(selected)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Status</p>
                <p className="font-semibold capitalize">
                  {normalizeStatus(selected.status)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Created</p>
                <p className="font-semibold">
                  {formatDate(selected.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 font-bold">Requirement Summary</h3>

              <pre className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                {selected.summary ||
                  JSON.stringify(
                    selected.requirements || {},
                    null,
                    2
                  )}
              </pre>
            </div>

            <div className="mt-5 break-all text-xs text-slate-400">
              Session ID: {selected.sessionId}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
