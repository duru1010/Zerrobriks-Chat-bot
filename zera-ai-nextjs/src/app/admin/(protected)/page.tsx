
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

async function getDashboardStats() {
  const db = await getDatabase();

  const [
    customers,
    conversations,
    requirements,
    properties,
    followups,
    visits,
    openLeads,
  ] = await Promise.all([
    db.collection("customers").countDocuments(),
    db.collection("conversations").countDocuments(),
    db.collection("property_leads").countDocuments(),
    db.collection("properties").countDocuments(),
    db.collection("followups").countDocuments({
      status: { $nin: ["completed", "cancelled"] },
    }),
    db.collection("visits").countDocuments(),
    db.collection("property_leads").countDocuments({
      status: { $nin: ["closed", "converted"] },
    }),
  ]);

  return {
    customers,
    conversations,
    requirements,
    properties,
    followups,
    visits,
    openLeads,
  };
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const cards = [
    { label: "Total Customers", value: stats.customers, icon: "♙" },
    { label: "Conversations", value: stats.conversations, icon: "▣" },
    { label: "Requirements", value: stats.requirements, icon: "▤" },
    { label: "Properties", value: stats.properties, icon: "⌂" },
    { label: "Open Leads", value: stats.openLeads, icon: "◎" },
    { label: "Pending Follow-ups", value: stats.followups, icon: "◷" },
    { label: "Visit Requests", value: stats.visits, icon: "▦" },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p>Monitor your Zerobriks AI chatbot operations.</p>
        </div>
        <span className="admin-live-status">● Live database</span>
      </div>

      <section className="admin-stats-grid">
        {cards.map(card => (
          <article className="admin-stat-card" key={card.label}>
            <div className="admin-stat-top">
              <span>{card.label}</span>
              <span className="admin-stat-icon">{card.icon}</span>
            </div>
            <strong>{card.value.toLocaleString("en-IN")}</strong>
            <small>Records in database</small>
          </article>
        ))}
      </section>

      <section className="admin-welcome-card">
        <div>
          <p className="admin-eyebrow">ZERA AI OPERATIONS</p>
          <h2>Welcome to your admin workspace.</h2>
          <p>
            Manage customers, property requirements, conversations,
            follow-ups, knowledge articles and privacy requests from
            one place.
          </p>
        </div>
        <div className="admin-welcome-symbol">Z</div>
      </section>

      <section className="admin-quick-section">
        <h2>Admin modules</h2>
        <div className="admin-quick-grid">
          {[
            ["Customer Master", "/admin/customers"],
            ["Requirement Master", "/admin/requirements"],
            ["Conversation Inbox", "/admin/conversations"],
            ["Follow-ups", "/admin/followups"],
           
            ["Analytics", "/admin/analytics"],
            ["Privacy & Audit", "/admin/privacy"],
          ].map(([label, href]) => (
            <a href={href} className="admin-quick-link" key={href}>
              <span>{label}</span>
              <span>→</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
