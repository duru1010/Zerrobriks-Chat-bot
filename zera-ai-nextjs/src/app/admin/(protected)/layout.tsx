
import { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import AdminLogout from "@/components/admin/AdminLogout";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: "▦" },
  { label: "Customers", href: "/admin/customers", icon: "♙" },
  { label: "Requirements", href: "/admin/requirements", icon: "▤" },
  { label: "Conversations", href: "/admin/conversations", icon: "▣" },
  { label: "Follow-ups", href: "/admin/followups", icon: "◷" },
 
  { label: "Analytics", href: "/admin/analytics", icon: "▥" },
  { label: "Privacy & Audit", href: "/admin/privacy", icon: "◇" },
];

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <span>Z</span>
          <div>
            <strong>ZEROBRIKS</strong>
            <small>ZeroBriks AI ADMIN</small>
          </div>
        </Link>

        <p className="admin-nav-heading">WORKSPACE</p>

        <nav className="admin-navigation">
          {navigation.map(item => (
            <Link href={item.href} key={item.href}>
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <span className="admin-online-dot" />
          System connected
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <strong>ZeroBriks AI Management</strong>
            <small>{admin.email}</small>
          </div>
          <AdminLogout />
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
