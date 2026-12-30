"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CalendarPlus, CheckCircle2, Users, Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { useDoctorProfile } from "@/hooks/useDoctorProfile";

export default function OperatorOverviewPage() {
  const { doctor, loading: doctorLoading, error: doctorError, reload: reloadDoctor } = useDoctorProfile();
  const [appointments, setAppointments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!doctor || doctor.verificationStatus !== "approved") return;
    Promise.all([
      apiRequest("/api/appointments/operator"),
      apiRequest("/api/analytics/operator"),
    ])
      .then(([a, metrics]) => {
        setAppointments(a.appointments || []);
        setAnalytics(metrics);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, [doctor]);

  const approved = doctor?.verificationStatus === "approved";
  const waitingQueue = appointments.filter((a) => ["pending", "confirmed", "in-progress"].includes(a.status));

  return (
    <DashboardLayout role="operator" title="Operator Dashboard" subtitle="Your verified practice, consultation queue and earnings.">
      {doctorLoading && <Loading text="Loading your doctor profile..." />}
      {doctorError && <ErrorState message={doctorError} onRetry={reloadDoctor} />}
      {!doctorLoading && !doctorError && (
        <>
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>{doctor ? doctor.name : "Complete your specialist application"}</h2>
                <p className="muted" style={{ margin: 0 }}>
                  {doctor
                    ? `${doctor.department} · ${doctor.clinicName || doctor.location} · License ${doctor.licenseNumber}`
                    : "Your doctor profile is derived from your authenticated session."}
                </p>
              </div>
              <div className="button-row">
                {doctor && <StatusBadge value={doctor.verificationStatus} />}
                <Link href="/dashboard/operator/profile" className="btn btn-outline btn-small">Doctor Profile</Link>
              </div>
            </div>
            {!approved && (
              <div className="callout callout-warning">
                <p style={{ margin: "0 0 12px" }}>
                  {doctor
                    ? `Verification status: ${doctor.verificationStatus}. ${doctor.verificationNote || "An administrator must approve your license documents before you can publish slots or see patients."}`
                    : "Submit your medical credentials for verification to unlock slots, patient queue and analytics."}
                </p>
                <Link href="/dashboard/operator/profile" className="btn btn-primary btn-small">Submit / Review Application</Link>
              </div>
            )}
          </div>

          {approved && state === "loading" && <Loading text="Loading your practice data..." />}
          {approved && state === "error" && <ErrorState message={error} onRetry={() => window.location.reload()} />}
          {approved && state === "ready" && (
            <>
              <div className="grid-4">
                <StatCard label="Active queue" value={waitingQueue.length} icon={Users} tone="accent" hint="Pending, confirmed or in progress" />
                <StatCard label="Total appointments" value={analytics?.totalAppointments || 0} icon={CalendarCheck} hint="All time" />
                <StatCard label="Completed visits" value={analytics?.completedAppointments || 0} icon={CheckCircle2} tone="success" hint="Consultations finished" />
                <StatCard label="Paid earnings" value={formatPrice(analytics?.totalRevenue || 0)} icon={Wallet} tone="success" hint="Backend-verified payments" />
              </div>

              <div className="grid-2">
                <div className="panel">
                  <div className="panel-head">
                    <h2>Next consultations</h2>
                    <Link href="/dashboard/operator/patients" className="btn btn-outline btn-small">Full queue</Link>
                  </div>
                  {waitingQueue.length === 0 ? (
                    <EmptyState icon={Users} title="Queue is clear" description="Booked patient consultations will appear here." />
                  ) : (
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead><tr><th>Patient</th><th>When</th><th>Status</th><th>Payment</th></tr></thead>
                        <tbody>
                          {waitingQueue.slice(0, 6).map((item) => (
                            <tr key={item.id}>
                              <td><strong>{item.patientName}</strong><br /><span className="muted">{item.mode}</span></td>
                              <td>{formatDate(item.date)} · {item.startTimeLabel}</td>
                              <td><StatusBadge value={item.status} /></td>
                              <td><StatusBadge value={item.paymentStatus} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="panel">
                  <div className="panel-head">
                    <h2>Quick actions</h2>
                  </div>
                  <div style={{ display: "grid", gap: 12 }}>
                    <Link href="/dashboard/operator/slots" className="btn btn-primary btn-block"><CalendarPlus size={16} /> Manage Consultation Slots</Link>
                    <Link href="/dashboard/operator/patients" className="btn btn-outline btn-block"><Users size={16} /> Open Patients Queue</Link>
                    <Link href="/dashboard/operator/analytics" className="btn btn-outline btn-block"><Wallet size={16} /> View Analytics &amp; Earnings</Link>
                    <div className="callout">
                      <p style={{ margin: 0 }}>All slots, appointments and analytics use your session-derived doctor identity. You cannot act on behalf of another specialist.</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
