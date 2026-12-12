
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

export default function AdminShell({
  children,
  adminEmail,
}: {
  children: React.ReactNode;
  adminEmail: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="admin-shell">

      {/* Mobile backdrop */}
      {menuOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${menuOpen ? "mobile-menu-open" : ""}`}
      >
        <Link
          href="/admin"
          className="admin-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span>Z</span>

          <div>
            <strong>ZEROBRIKS</strong>
            <small>ZEROBRIKS AI ADMIN</small>
          </div>
        </Link>

        <p className="admin-nav-heading">WORKSPACE</p>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                href={item.href}
                key={item.href}
                className={active ? "active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <span className="admin-online-dot" />
          System connected
        </div>
      </aside>

      {/* Main area */}
      <div className="admin-main">

        <header className="admin-topbar">

          <div className="admin-topbar-left">

            {/* Hamburger - mobile only */}
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            <div className="admin-topbar-info">
              <strong>ZeroBriks AI Management</strong>
              <small>{adminEmail}</small>
            </div>

          </div>

          <AdminLogout />

        </header>

        <main className="admin-content">
          {children}
        </main>

      </div>
    </div>
  );
}
