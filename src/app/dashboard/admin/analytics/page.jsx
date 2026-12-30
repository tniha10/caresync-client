"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, CalendarCheck, ShieldCheck, Users, Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import StatCard from "@/components/StatCard";
import BarChart from "@/components/BarChart";
import { apiRequest } from "@/lib/api";
import { formatPrice, label } from "@/lib/format";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setState("loading");
    apiRequest("/api/analytics/admin")
      .then((result) => {
        setStats(result);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  useEffect(load, [load]);

  return (
    <DashboardLayout role="admin" title="Global Analytics" subtitle="Aggregated platform metrics computed with MongoDB aggregation pipelines.">
      {state === "loading" && <Loading text="Aggregating platform metrics..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && stats && (
        <>
          <div className="grid-4">
            <StatCard label="Verified revenue" value={formatPrice(stats.totalRevenue || 0)} icon={Wallet} tone="success" hint={`${stats.successfulTransactions || 0} paid transactions`} />
            <StatCard label="Total users" value={stats.totalUsers || 0} icon={Users} hint={`${stats.patients || 0} patients · ${stats.operators || 0} operators`} />
            <StatCard label="Appointments" value={stats.totalAppointments || 0} icon={CalendarCheck} tone="accent" hint={`${stats.completedAppointments || 0} completed · ${stats.activeAppointments || 0} active`} />
            <StatCard label="Pending verifications" value={stats.pendingDoctorApplications || 0} icon={ShieldCheck} tone="warning" hint="Awaiting credential review" />
          </div>

          <div className="grid-2">
            <div className="panel">
              <div className="panel-head"><h2><Activity size={18} /> Users by role</h2></div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Role</th><th>Accounts</th></tr></thead>
                  <tbody>
                    <tr><td>Patient</td><td>{stats.patients || 0}</td></tr>
                    <tr><td>Doctor / Operator</td><td>{stats.operators || 0}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h2>Top departments</h2></div>
              {(stats.topSpecialties || []).length === 0 ? (
                <p className="muted">No verified specialists in the directory yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Department</th><th>Specialists</th><th>Average fee</th></tr></thead>
                    <tbody>
                      {stats.topSpecialties.map((item) => (
                        <tr key={item.specialty}>
                          <td>{label(item.specialty)}</td>
                          <td>{item.doctors}</td>
                          <td>{formatPrice(item.averageFee)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <BarChart
            data={(stats.topSpecialties || []).map((item) => ({ name: label(item.specialty), doctors: item.doctors }))}
            valueKey="doctors"
            labelKey="name"
            title="Verified specialists by department"
          />
        </>
      )}
    </DashboardLayout>
  );
}
