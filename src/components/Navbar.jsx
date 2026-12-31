"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { authClient, useSession } from "@/lib/auth-client";
import { useToast } from "./ToastProvider";
import { initials, label } from "@/lib/format";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/departments", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
];

function dashboardHref(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/patient";
}

function appointmentsHref(role) {
  if (role === "admin") return "/dashboard/admin/appointments";
  if (role === "operator") return "/dashboard/operator/patients";
  return "/dashboard/patient/appointments";
}

function appointmentsLabel(role) {
  if (role === "admin") return "Manage Appointments";
  if (role === "operator") return "Schedule Queue";
  return "My Appointments";
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleLogout = async () => {
    await authClient.signOut();
    toast.success("You have signed out safely.");
    setProfileOpen(false);
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Logo />

        <nav className="nav-links" aria-label="Main navigation">
          {PUBLIC_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={`nav-link ${isActive(link.href) ? "active" : ""}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          {!isPending && user ? (
            <div className="profile-menu" ref={profileRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                {user.image ? (
                  <img src={user.image} alt="" className="avatar" />
                ) : (
                  <span className="avatar avatar-initials">{initials(user.name)}</span>
                )}
                <span className="profile-meta">
                  <span className="profile-name">{user.name}</span>
                  <span className="role-badge">{label(user.role)}</span>
                </span>
                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown" role="menu">
                  <div className="dropdown-header">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                    <span className="role-badge">{label(user.role)}</span>
                  </div>
                  <Link href={dashboardHref(user.role)} className="dropdown-item" role="menuitem">
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <Link
                    href={appointmentsHref(user.role)}
                    className="dropdown-item"
                    role="menuitem"
                  >
                    <CalendarDays size={16} />
                    {appointmentsLabel(user.role)}
                  </Link>
                  <Link href="/profile" className="dropdown-item" role="menuitem">
                    <Settings size={16} /> Profile Settings
                  </Link>
                  <Link href="/ai-assistant" className="dropdown-item" role="menuitem">
                    <Sparkles size={16} /> AI Health Assistant
                  </Link>
                  <button type="button" className="dropdown-item danger" onClick={handleLogout} role="menuitem">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-links">
              <Link href="/sign-in" className="btn btn-ghost btn-small">
                <UserRound size={15} /> Login
              </Link>
              <Link href="/sign-up" className="btn btn-primary btn-small">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="icon-button mobile-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav">
          <div className="container mobile-nav-inner">
            {PUBLIC_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={`mobile-nav-link ${isActive(link.href) ? "active" : ""}`}>
                {link.label}
              </Link>
            ))}
            <div className="mobile-nav-divider" />
            {user ? (
              <>
                <Link href={dashboardHref(user.role)} className="mobile-nav-link">
                  Dashboard ({label(user.role)})
                </Link>
                <Link href="/profile" className="mobile-nav-link">
                  Profile Settings
                </Link>
                <button type="button" className="btn btn-outline btn-block" onClick={handleLogout}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/sign-in" className="btn btn-outline btn-block">Login</Link>
                <Link href="/sign-up" className="btn btn-primary btn-block">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
