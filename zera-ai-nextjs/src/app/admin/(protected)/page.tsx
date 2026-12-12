
import { getDatabase } from "@/lib/mongodb";
import DashboardCharts from "./DashboardCharts";

export const dynamic = "force-dynamic";

type PropertyRecord = {
  [key: string]: unknown;
  _id?: unknown;
};

function getRecordDate(record: PropertyRecord): Date | null {
  const dateFields = [
    "createdAt",
    "created_at",
    "createdOn",
    "created_on",
    "dateCreated",
    "created",
    "submittedAt",
    "submitted_at",
    "listedAt",
    "listed_at",
  ];

  for (const field of dateFields) {
    const value = record[field];

    if (value === undefined || value === null || value === "") {
      continue;
    }

    const date =
      value instanceof Date
        ? value
        : new Date(value as string | number);

    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  const id = record._id as {
    getTimestamp?: () => Date;
  } | undefined;

  if (id && typeof id.getTimestamp === "function") {
    const date = id.getTimestamp();

    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
}

function getMonthlyData(
  records: PropertyRecord[],
  months: number
) {
  const now = new Date();

  const data = Array.from({ length: months }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (months - 1 - index),
      1
    );

    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: date.toLocaleDateString("en-IN", {
        month: "short",
      }),
      count: 0,
    };
  });

  for (const record of records) {
    const date = getRecordDate(record);

    if (!date) continue;

    const key = `${date.getFullYear()}-${date.getMonth()}`;

    const matchingMonth = data.find(
      item => item.key === key
    );

    if (matchingMonth) {
      matchingMonth.count++;
    }
  }

  return data.map(({ month, count }) => ({
    month,
    count,
  }));
}

function getFieldValue(
  record: PropertyRecord,
  fields: string[]
): string {
  for (const field of fields) {
    const value = record[field];

    if (
      typeof value === "string" &&
      value.trim().length > 0
    ) {
      return value.trim();
    }
  }

  return "Unspecified";
}

function getDistribution(
  records: PropertyRecord[],
  fields: string[]
) {
  const counts = new Map<string, number>();

  for (const record of records) {
    const value = getFieldValue(record, fields);

    const normalized = value
      .replace(/[_-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, char => char.toUpperCase());

    counts.set(
      normalized,
      (counts.get(normalized) || 0) + 1
    );
  }

  return Array.from(counts.entries()).map(
    ([name, value]) => ({
      name,
      value,
    })
  );
}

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
    customerRecords,
    propertyRecords,
  ] = await Promise.all([
    db.collection("customers").countDocuments(),

    db.collection("conversations").countDocuments(),

    db.collection("property_leads").countDocuments(),

    db.collection("properties").countDocuments(),

    db.collection("followups").countDocuments({
      status: {
        $nin: ["completed", "cancelled"],
      },
    }),

    db.collection("visits").countDocuments(),

    db.collection("property_leads").countDocuments({
      status: {
        $nin: ["closed", "converted"],
      },
    }),

    db.collection("customers")
      .find(
        {},
        {
          projection: {
            createdAt: 1,
            created_at: 1,
            createdOn: 1,
            created_on: 1,
            dateCreated: 1,
            created: 1,
            _id: 1,
          },
        }
      )
      .toArray(),

    db.collection("properties")
      .find(
        {},
        {
          projection: {
            _id: 1,

            createdAt: 1,
            created_at: 1,
            createdOn: 1,
            created_on: 1,
            dateCreated: 1,
            created: 1,
            submittedAt: 1,
            submitted_at: 1,
            listedAt: 1,
            listed_at: 1,

            status: 1,
            propertyStatus: 1,
            property_status: 1,
            listingStatus: 1,
            listing_status: 1,
            approvalStatus: 1,

            category: 1,
            propertyCategory: 1,
            property_category: 1,
            propertyType: 1,
            property_type: 1,
            type: 1,
            purpose: 1,
            listingType: 1,
            listing_type: 1,
          },
        }
      )
      .toArray(),
  ]);

  const monthlyCustomers = getMonthlyData(
    customerRecords as PropertyRecord[],
    6
  );

  let runningTotal = 0;

  const customerGrowth = monthlyCustomers.map(item => {
    runningTotal += item.count;

    return {
      month: item.month,
      customers: runningTotal,
    };
  });

  const propertyStatus = getDistribution(
    propertyRecords as PropertyRecord[],
    [
      "status",
      "propertyStatus",
      "property_status",
      "listingStatus",
      "listing_status",
      "approvalStatus",
    ]
  );

  const propertyCategory = getDistribution(
    propertyRecords as PropertyRecord[],
    [
      "category",
      "propertyCategory",
      "property_category",
      "propertyType",
      "property_type",
      "type",
      "purpose",
      "listingType",
      "listing_type",
    ]
  );

  return {
    customers,
    conversations,
    requirements,
    properties,
    followups,
    visits,
    openLeads,

    monthlyCustomers,
    customerGrowth,

    propertyStatus,
    propertyCategory,
  };
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const cards = [
    {
      label: "Total Customers",
      value: stats.customers,
      icon: "♙",
    },
    {
      label: "Conversations",
      value: stats.conversations,
      icon: "▣",
    },
    {
      label: "Requirements",
      value: stats.requirements,
      icon: "▤",
    },
    {
      label: "Properties",
      value: stats.properties,
      icon: "⌂",
    },
    {
      label: "Open Leads",
      value: stats.openLeads,
      icon: "◎",
    },
    {
      label: "Pending Follow-ups",
      value: stats.followups,
      icon: "◷",
    },
    {
      label: "Visit Requests",
      value: stats.visits,
      icon: "▦",
    },
  ];

  const chartStats = [
    { name: "Customers", value: stats.customers },
    { name: "Properties", value: stats.properties },
    { name: "Requirements", value: stats.requirements },
    { name: "Conversations", value: stats.conversations },
    { name: "Follow-ups", value: stats.followups },
    { name: "Visits", value: stats.visits },
  ];

  return (
    <div className="admin-dashboard">

      {/* OVERVIEW */}

      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">OVERVIEW</p>

          <h1>Dashboard</h1>

          <p>
            Monitor your Zerobriks AI chatbot operations.
          </p>
        </div>

        <span className="admin-live-status">
          ● Live database
        </span>
      </div>

      {/* STATISTICS */}

      <section className="admin-stats-grid">
        {cards.map(card => (
          <article
            className="admin-stat-card"
            key={card.label}
          >
            <div className="admin-stat-top">
              <span>{card.label}</span>

              <span className="admin-stat-icon">
                {card.icon}
              </span>
            </div>

            <strong>
              {card.value.toLocaleString("en-IN")}
            </strong>

            <small>Records in database</small>
          </article>
        ))}
      </section>

      {/* PERFORMANCE AND ANALYTICS */}

      <section className="admin-dashboard-charts">

        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">
              PERFORMANCE
            </p>

            <h2>Analytics Overview</h2>
          </div>

          <span>Last 6 months</span>
        </div>

        <DashboardCharts
          databaseDistribution={chartStats}
          monthlyCustomers={stats.monthlyCustomers}
          customerGrowth={stats.customerGrowth}
          propertyStatus={stats.propertyStatus}
          propertyCategory={stats.propertyCategory}
        />

      </section>

      {/* WELCOME */}

      <section className="admin-welcome-card">
        <div>
          <p className="admin-eyebrow">
            ZERA AI OPERATIONS
          </p>

          <h2>
            Welcome to your admin workspace.
          </h2>

          <p>
            Manage customers, property requirements,
            conversations, follow-ups, knowledge articles
            and privacy requests from one place.
          </p>
        </div>

        <div className="admin-welcome-symbol">
          Z
        </div>
      </section>

      {/* ADMIN MODULES */}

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
            <a
              href={href}
              className="admin-quick-link"
              key={href}
            >
              <span>{label}</span>
              <span>→</span>
            </a>
          ))}
        </div>
      </section>

    </div>
  );
}
