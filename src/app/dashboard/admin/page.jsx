"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CalendarCheck, Clock3, ShieldCheck, Stethoscope, Users, Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import StatCard from "@/components/StatCard";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";

export default function AdminOverviewPage() {
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);

  useEffect(() => {
    Promise.all([
      apiRequest("/api/analytics/admin"),
      apiRequest("/api/admin/doctors?status=pending"),
    ])
      .then(([stats, doctors]) => {
        setAnalytics(stats);
        setPendingDoctors(doctors.doctors || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  return (
    <DashboardLayout role="admin" title="Admin Dashboard" subtitle="Platform-wide verification, roles, appointments and transaction audit.">
      {state === "loading" && <Loading text="Loading platform analytics..." />}
      {state === "error" && <ErrorState message={error} onRetry={() => window.location.reload()} />}
      {state === "ready" && analytics && (
        <>
          <div className="grid-4">
            <StatCard label="Total users" value={analytics.totalUsers || 0} icon={Users} hint={`${analytics.patients || 0} patients · ${analytics.operators || 0} operators`} />
            <StatCard label="Verified revenue" value={formatPrice(analytics.totalRevenue || 0)} icon={Wallet} tone="success" hint={`${analytics.successfulTransactions || 0} paid transactions`} />
            <StatCard label="Appointments" value={analytics.totalAppointments || 0} icon={CalendarCheck} tone="accent" hint={`${analytics.activeAppointments || 0} active · ${analytics.completedAppointments || 0} completed`} />
            <StatCard label="Pending verifications" value={analytics.pendingDoctorApplications || 0} icon={ShieldCheck} tone="warning" hint="Doctor applications awaiting review" />
          </div>

          <div className="grid-2">
            <div className="panel">
              <div className="panel-head">
                <div><h2>Doctor applications awaiting review</h2><p className="muted" style={{ margin: 0 }}>Inspect license documents before granting a verification badge.</p></div>
                <Link href="/dashboard/admin/doctors" className="btn btn-outline btn-small">Review all</Link>
              </div>
              {pendingDoctors.length === 0 ? (
                <div className="callout"><p style={{ margin: 0 }}>No pending doctor applications.</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Applicant</th><th>Department</th><th>License</th><th>Submitted</th></tr></thead>
                    <tbody>
                      {pendingDoctors.slice(0, 6).map((doc) => (
                        <tr key={doc.id}>
                          <td><strong>{doc.name}</strong><br /><span className="muted">{doc.email}</span></td>
                          <td>{doc.department}</td>
                          <td>{doc.licenseNumber}</td>
                          <td>{formatDate(doc.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="panel">
              <div className="panel-head"><h2><Activity size={18} /> Platform controls</h2></div>
              <div style={{ display: "grid", gap: 10 }}>
                <Link href="/dashboard/admin/doctors" className="btn btn-primary btn-block"><Stethoscope size={16} /> Doctor Verification</Link>
                <Link href="/dashboard/admin/users" className="btn btn-outline btn-block"><Users size={16} /> Users &amp; Roles</Link>
                <Link href="/dashboard/admin/transactions" className="btn btn-outline btn-block"><Wallet size={16} /> Transaction Audit</Link>
                <Link href="/dashboard/admin/contact" className="btn btn-outline btn-block"><Clock3 size={16} /> Support Tickets</Link>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
