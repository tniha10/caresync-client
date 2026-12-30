"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import Loading from "./Loading";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { label } from "@/lib/format";

const NAV = {
  patient: [
    { href: "/dashboard/patient", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/patient/appointments", label: "My Appointments", icon: CalendarCheck },
    { href: "/dashboard/patient/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/patient/profile", label: "Profile Settings", icon: Settings },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/operator/slots", label: "Manage Slots", icon: CalendarPlus },
    { href: "/dashboard/operator/patients", label: "Patients Queue", icon: Users },
    { href: "/dashboard/operator/analytics", label: "Analytics & Earnings", icon: Activity },
    { href: "/dashboard/operator/profile", label: "Doctor Profile", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/doctors", label: "Doctor Verification", icon: ShieldCheck },
    { href: "/dashboard/admin/appointments", label: "Appointments", icon: ClipboardList },
    { href: "/dashboard/admin/users", label: "Users & Roles", icon: Users },
    { href: "/dashboard/admin/transactions", label: "Transaction Audit", icon: Wallet },
    { href: "/dashboard/admin/analytics", label: "Global Analytics", icon: Activity },
    { href: "/dashboard/admin/contact", label: "Support Tickets", icon: MessageSquare },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
  ],
};

const AUTH_ROLE = { patient: "user", operator: "operator", admin: "admin" };

export default function DashboardLayout({ role, title, subtitle, children }) {
  const { ready, user } = useAuthGuard(AUTH_ROLE[role] || role);
  const pathname = usePathname();
  const links = NAV[role] || [];

  if (!ready) return <Loading text="Preparing your dashboard..." />;

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-top">
          <Logo />
          <span className="role-badge">{label(role)}</span>
        </div>
        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {links.map(({ href, label: itemLabel, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`sidebar-link ${active ? "active" : ""}`}>
                <Icon size={17} /> <span>{itemLabel}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <Link href="/" className="sidebar-link"><LayoutDashboard size={16} /> Public Website</Link>
        </div>
      </aside>

      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="topbar-actions">
            <span className="signed-in-as">Signed in as <strong>{user.name}</strong></span>
            <ThemeToggle />
          </div>
        </header>
        <div className="dashboard-body">{children}</div>
      </div>
    </div>
  );
}
