
// import { getDatabase } from "@/lib/mongodb";
// import DashboardCharts from "./DashboardCharts";

// export const dynamic = "force-dynamic";

// type RecordDate = {
//   createdAt?: Date | string;
//   created_at?: Date | string;
//   createdOn?: Date | string;
//   created_on?: Date | string;
//   dateCreated?: Date | string;
// };

// function getRecordDate(record: RecordDate): Date | null {
//   const value =
//     record.createdAt ||
//     record.created_at ||
//     record.createdOn ||
//     record.created_on ||
//     record.dateCreated;

//   if (!value) return null;

//   const date = new Date(value);
//   return Number.isNaN(date.getTime()) ? null : date;
// }

// function getMonthlyData(
//   records: RecordDate[],
//   months: number
// ) {
//   const now = new Date();

//   const data = Array.from({ length: months }, (_, index) => {
//     const date = new Date(
//       now.getFullYear(),
//       now.getMonth() - (months - 1 - index),
//       1
//     );

//     return {
//       key: `${date.getFullYear()}-${date.getMonth()}`,
//       month: date.toLocaleDateString("en-IN", {
//         month: "short",
//       }),
//       count: 0,
//     };
//   });

//   for (const record of records) {
//     const date = getRecordDate(record);
//     if (!date) continue;

//     const key = `${date.getFullYear()}-${date.getMonth()}`;
//     const month = data.find(item => item.key === key);

//     if (month) month.count++;
//   }

//   return data.map(({ month, count }) => ({ month, count }));
// }

// async function getDashboardStats() {
//   const db = await getDatabase();

//   const [
//     customers,
//     conversations,
//     requirements,
//     properties,
//     followups,
//     visits,
//     openLeads,
//     customerRecords,
//     propertyRecords,
//   ] = await Promise.all([
//     db.collection("customers").countDocuments(),
//     db.collection("conversations").countDocuments(),
//     db.collection("property_leads").countDocuments(),
//     db.collection("properties").countDocuments(),
//     db.collection("followups").countDocuments({
//       status: { $nin: ["completed", "cancelled"] },
//     }),
//     db.collection("visits").countDocuments(),
//     db.collection("property_leads").countDocuments({
//       status: { $nin: ["closed", "converted"] },
//     }),
//     db.collection("customers")
//       .find({}, {
//         projection: {
//           createdAt: 1,
//           created_at: 1,
//           createdOn: 1,
//           created_on: 1,
//           dateCreated: 1,
//         },
//       })
//       .toArray(),
//     db.collection("properties")
//       .find({}, {
//         projection: {
//           createdAt: 1,
//           created_at: 1,
//           createdOn: 1,
//           created_on: 1,
//           dateCreated: 1,
//         },
//       })
//       .toArray(),
//   ]);

//   const monthlyCustomers = getMonthlyData(
//     customerRecords,
//     6
//   );

//   const monthlyProperties = getMonthlyData(
//     propertyRecords,
//     6
//   );

//   let runningTotal = 0;

//   const customerGrowth = monthlyCustomers.map(item => {
//     runningTotal += item.count;

//     return {
//       month: item.month,
//       customers: runningTotal,
//     };
//   });

//   return {
//     customers,
//     conversations,
//     requirements,
//     properties,
//     followups,
//     visits,
//     openLeads,
//     monthlyCustomers,
//     monthlyProperties,
//     customerGrowth,
//   };
// }

// export default async function AdminDashboard() {
//   const stats = await getDashboardStats();

//   const cards = [
//     {
//       label: "Total Customers",
//       value: stats.customers,
//       icon: "♙",
//     },
//     {
//       label: "Conversations",
//       value: stats.conversations,
//       icon: "▣",
//     },
//     {
//       label: "Requirements",
//       value: stats.requirements,
//       icon: "▤",
//     },
//     {
//       label: "Properties",
//       value: stats.properties,
//       icon: "⌂",
//     },
//     {
//       label: "Open Leads",
//       value: stats.openLeads,
//       icon: "◎",
//     },
//     {
//       label: "Pending Follow-ups",
//       value: stats.followups,
//       icon: "◷",
//     },
//     {
//       label: "Visit Requests",
//       value: stats.visits,
//       icon: "▦",
//     },
//   ];

//   const chartStats = [
//     { name: "Customers", value: stats.customers },
//     { name: "Properties", value: stats.properties },
//     { name: "Requirements", value: stats.requirements },
//     { name: "Conversations", value: stats.conversations },
//     { name: "Follow-ups", value: stats.followups },
//     { name: "Visits", value: stats.visits },
//   ];

//   return (
//     <div className="admin-dashboard">
//       <div className="admin-page-heading">
//         <div>
//           <p className="admin-eyebrow">OVERVIEW</p>
//           <h1>Dashboard</h1>
//           <p>
//             Monitor your Zerobriks AI chatbot operations.
//           </p>
//         </div>

//         <span className="admin-live-status">
//           ● Live database
//         </span>
//       </div>

//       <section className="admin-stats-grid">
//         {cards.map(card => (
//           <article
//             className="admin-stat-card"
//             key={card.label}
//           >
//             <div className="admin-stat-top">
//               <span>{card.label}</span>
//               <span className="admin-stat-icon">
//                 {card.icon}
//               </span>
//             </div>

//             <strong>
//               {card.value.toLocaleString("en-IN")}
//             </strong>

//             <small>Records in database</small>
//           </article>
//         ))}
//       </section>

//       <section className="admin-dashboard-charts">
//         <div className="admin-section-heading">
//           <div>
//             <p className="admin-eyebrow">PERFORMANCE</p>
//             <h2>Analytics Overview</h2>
//           </div>
//           <span>Last 6 months</span>
//         </div>

//         <DashboardCharts
//           databaseDistribution={chartStats}
//           monthlyCustomers={stats.monthlyCustomers}
//           monthlyProperties={stats.monthlyProperties}
//           customerGrowth={stats.customerGrowth}
//         />
//       </section>

//       <section className="admin-welcome-card">
//         <div>
//           <p className="admin-eyebrow">
//             ZERA AI OPERATIONS
//           </p>

//           <h2>
//             Welcome to your admin workspace.
//           </h2>

//           <p>
//             Manage customers, property requirements,
//             conversations, follow-ups, knowledge articles
//             and privacy requests from one place.
//           </p>
//         </div>

//         <div className="admin-welcome-symbol">Z</div>
//       </section>

//       <section className="admin-quick-section">
//         <h2>Admin modules</h2>

//         <div className="admin-quick-grid">
//           {[
//             ["Customer Master", "/admin/customers"],
//             ["Requirement Master", "/admin/requirements"],
//             ["Conversation Inbox", "/admin/conversations"],
//             ["Follow-ups", "/admin/followups"],
//             ["Analytics", "/admin/analytics"],
//             ["Privacy & Audit", "/admin/privacy"],
//           ].map(([label, href]) => (
//             <a
//               href={href}
//               className="admin-quick-link"
//               key={href}
//             >
//               <span>{label}</span>
//               <span>→</span>
//             </a>
//           ))}
//         </div>
//       </section>
//     </div>
//   );
// }




import { getDatabase } from "@/lib/mongodb";
import type { Document, WithId } from "mongodb";
import DashboardCharts from "./DashboardCharts";

export const dynamic = "force-dynamic";

type RecordDate = {
  createdAt?: Date | string;
  created_at?: Date | string;
  createdOn?: Date | string;
  created_on?: Date | string;
  dateCreated?: Date | string;
};

type MongoDateRecord = WithId<Document> & RecordDate;

function getRecordDate(record: MongoDateRecord): Date | null {
  const value =
    record.createdAt ||
    record.created_at ||
    record.createdOn ||
    record.created_on ||
    record.dateCreated;

  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getMonthlyData(
  records: readonly MongoDateRecord[],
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

    const month = data.find(item => item.key === key);

    if (month) {
      month.count++;
    }
  }

  return data.map(({ month, count }) => ({
    month,
    count,
  }));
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
      status: { $nin: ["completed", "cancelled"] },
    }),

    db.collection("visits").countDocuments(),

    db.collection("property_leads").countDocuments({
      status: { $nin: ["closed", "converted"] },
    }),

    db.collection<MongoDateRecord>("customers")
      .find(
        {},
        {
          projection: {
            createdAt: 1,
            created_at: 1,
            createdOn: 1,
            created_on: 1,
            dateCreated: 1,
          },
        }
      )
      .toArray(),

    db.collection<MongoDateRecord>("properties")
      .find(
        {},
        {
          projection: {
            createdAt: 1,
            created_at: 1,
            createdOn: 1,
            created_on: 1,
            dateCreated: 1,
          },
        }
      )
      .toArray(),
  ]);

  const monthlyCustomers = getMonthlyData(
    customerRecords,
    6
  );

  const monthlyProperties = getMonthlyData(
    propertyRecords,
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

  return {
    customers,
    conversations,
    requirements,
    properties,
    followups,
    visits,
    openLeads,
    monthlyCustomers,
    monthlyProperties,
    customerGrowth,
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

      <section className="admin-dashboard-charts">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">PERFORMANCE</p>
            <h2>Analytics Overview</h2>
          </div>

          <span>Last 6 months</span>
        </div>

        <DashboardCharts
          databaseDistribution={chartStats}
          monthlyCustomers={stats.monthlyCustomers}
          monthlyProperties={stats.monthlyProperties}
          customerGrowth={stats.customerGrowth}
        />
      </section>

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
