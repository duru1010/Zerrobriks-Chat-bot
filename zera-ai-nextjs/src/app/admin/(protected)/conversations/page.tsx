
"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
};

type Conversation = {
  _id: string;
  sessionId: string;
  customerId: string | null;
  customerName?: string;
  mobile?: string;
  language?: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
};

export default function ConversationsPage() {
  const searchParams = useSearchParams();
  const selectedCustomerId = searchParams.get("customerId") || "";

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: "1",
        limit: "100",
        search,
      });

      if (selectedCustomerId) {
        params.set("customerId", selectedCustomerId);
      }

      const response = await fetch(
        `/api/admin/conversations?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load conversations.");
      }

      setConversations(data.conversations);

      setSelected((current) => {
        if (!current) return null;

        return (
          data.conversations.find(
            (item: Conversation) => item._id === current._id
          ) || null
        );
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [search, selectedCustomerId]);

  useEffect(() => {
    const timer = setTimeout(fetchConversations, 300);
    return () => clearTimeout(timer);
  }, [fetchConversations]);

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ZERA AI OPERATIONS</p>
          <h1>Conversation Inbox</h1>
          <p>View real conversations saved in MongoDB Atlas.</p>
        </div>

        <button
          onClick={fetchConversations}
          disabled={loading}
          className="admin-quick-link"
        >
          ↻ Refresh
        </button>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search customer, mobile or session..."
        className="mb-5 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900"
      />

      {selectedCustomerId && (
        <p className="mb-4 text-sm text-slate-500">
          Showing conversations for the selected customer.
        </p>
      )}

      {error && <p className="py-5 text-red-500">{error}</p>}

      {loading ? (
        <p className="py-10 text-center">Loading conversations...</p>
      ) : !error && conversations.length === 0 ? (
        <p className="py-10 text-center text-slate-500">
          No conversations found in MongoDB.
        </p>
      ) : !error ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.5fr)]">
          {/* Conversation list */}
          <section className="admin-quick-section">
            <h2 className="mb-4">All Conversations</h2>

            <div className="space-y-3">
              {conversations.map((conversation) => (
                <button
                  key={conversation._id}
                  onClick={() => setSelected(conversation)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selected?._id === conversation._id
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="font-semibold text-slate-900">
                    {conversation.customerName || "Unknown Customer"}
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {conversation.mobile || "No mobile number"}
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {conversation.messages?.at(-1)?.content ||
                      "No messages"}
                  </p>

                  <div className="mt-3 flex justify-between text-xs text-slate-500">
                    <span>
                      {conversation.messages?.length || 0} messages
                    </span>
                    <span>{conversation.language || "English"}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Selected conversation */}
          <section className="admin-quick-section min-w-0">
            {!selected ? (
              <div className="py-20 text-center text-slate-500">
                Select a conversation to view its messages.
              </div>
            ) : (
              <>
                <div className="mb-5 border-b pb-4">
                  <h2 className="text-xl font-bold">
                    {selected.customerName || "Customer Conversation"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {selected.mobile || "No mobile"} ·{" "}
                    {selected.language || "English"}
                  </p>

                  <p className="mt-2 break-all text-xs text-slate-400">
                    Session: {selected.sessionId}
                  </p>
                </div>

                <div className="max-h-[650px] space-y-4 overflow-y-auto">
                  {selected.messages?.map((message, index) => {
                    const isUser = message.role === "user";

                    return (
                      <div
                        key={`${selected._id}-${index}`}
                        className={`flex ${
                          isUser ? "justify-start" : "justify-end"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl p-4 ${
                            isUser
                              ? "bg-slate-100 text-slate-900"
                              : "bg-blue-600 text-white"
                          }`}
                        >
                          <p className="mb-2 text-xs font-semibold">
                            {isUser ? "CUSTOMER" : "ZERA AI"}
                          </p>

                          <p className="whitespace-pre-wrap break-words text-sm">
                            {message.content}
                          </p>

                          {message.timestamp && (
                            <p className="mt-2 text-right text-xs opacity-70">
                              {new Date(
                                message.timestamp
                              ).toLocaleString("en-IN")}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
