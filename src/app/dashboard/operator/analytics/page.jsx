"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CalendarCheck, CheckCircle2, Star, Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import StatCard from "@/components/StatCard";
import BarChart from "@/components/BarChart";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useDoctorProfile } from "@/hooks/useDoctorProfile";

export default function OperatorAnalyticsPage() {
  const { doctor, loading: doctorLoading } = useDoctorProfile();
  const [analytics, setAnalytics] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!doctor) return;
    setState("loading");
    try {
      const result = await apiRequest("/api/analytics/operator");
      setAnalytics(result);
      setState("ready");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  }, [doctor]);

  useEffect(() => {
    if (doctor?.verificationStatus === "approved") load();
  }, [doctor, load]);

  const unavailable = doctorLoading || doctor?.verificationStatus !== "approved";

  return (
    <DashboardLayout role="operator" title="Analytics & Earnings" subtitle="Live metrics aggregated by the server from your session-scoped doctor profile.">
      {unavailable ? (
        <div className="callout callout-warning">
          <p style={{ marginBottom: 12 }}>Analytics are available after your doctor profile is verified.</p>
          <Link href="/dashboard/operator/profile" className="btn btn-primary btn-small">Open Doctor Profile</Link>
        </div>
      ) : state === "loading" && !analytics ? (
        <Loading text="Aggregating consultation analytics..." />
      ) : state === "error" ? (
        <ErrorState message={error} onRetry={load} />
      ) : analytics ? (
        <>
          <div className="callout">
            Showing aggregation for <strong>{analytics.doctorName}</strong> (doctor ID <code>{analytics.doctorId}</code>).
            The MongoDB <code>$match</code> stage is scoped to your session-derived doctor profile.
          </div>

          <div className="grid-4">
            <StatCard label="Total appointments" value={analytics.totalAppointments || 0} icon={CalendarCheck} hint="All consultations" />
            <StatCard label="Completed" value={analytics.completedAppointments || 0} icon={CheckCircle2} tone="success" hint="Finished visits" />
            <StatCard label="Active" value={analytics.activeAppointments || 0} icon={Activity} tone="accent" hint="Pending, confirmed, in progress" />
            <StatCard label="Paid earnings" value={formatPrice(analytics.totalRevenue || 0)} icon={Wallet} tone="success" hint="Backend-verified payments" />
          </div>

          <div className="grid-2">
            <BarChart data={analytics.monthlyVolume || []} valueKey="appointments" labelKey="month" title="Monthly consultation volume" />
            <BarChart data={analytics.monthlyVolume || []} valueKey="revenue" labelKey="month" title="Monthly verified revenue" />
          </div>

          <div className="grid-2">
            <div className="panel">
              <div className="panel-head"><h2><Star size={18} /> Patient feedback</h2></div>
              {(analytics.recentFeedback || []).length === 0 ? (
                <p className="muted">No patient ratings recorded yet.</p>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {analytics.recentFeedback.map((item, index) => (
                    <div key={index} className="callout">
                      <strong>{item.rating} / 5</strong>
                      {item.feedback && <p style={{ margin: "4px 0 0" }}>{item.feedback}</p>}
                    </div>
                  ))}
                </div>
              )}
              {analytics.averageRating ? (
                <p className="muted" style={{ marginTop: 14 }}>Average rating across your appointments: <strong>{analytics.averageRating} / 5</strong></p>
              ) : null}
            </div>

            <div className="panel">
              <div className="panel-head"><h2>Doctor rating breakdown</h2></div>
              {(analytics.doctorRatings || []).length === 0 ? (
                <p className="muted">Ratings will appear after patients complete the post-visit feedback form.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Specialist</th><th>Average</th><th>Ratings</th></tr></thead>
                    <tbody>
                      {analytics.doctorRatings.map((item) => (
                        <tr key={item.doctorId}>
                          <td>{item.doctorName}</td>
                          <td>{item.averageRating} / 5</td>
                          <td>{item.ratingCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </DashboardLayout>
  );
}
