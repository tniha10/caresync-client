"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CalendarPlus, CheckCircle2, CreditCard, Stethoscope } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import PayButton from "@/components/PayButton";
import ReceiptButton from "@/components/ReceiptButton";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";

export default function PatientOverviewPage() {
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    Promise.all([
      apiRequest("/api/appointments/me"),
      apiRequest("/api/payments/me"),
    ])
      .then(([a, p]) => {
        setAppointments(a.appointments || []);
        setTransactions(p.transactions || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  const active = appointments.filter((a) => ["pending", "confirmed", "in-progress"].includes(a.status));
  const completed = appointments.filter((a) => a.status === "completed");
  const paidTotal = transactions
    .filter((t) => t.status === "paid")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const currency = transactions.find((t) => t.status === "paid")?.currency || "usd";
  const upcoming = active.slice().sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));

  return (
    <DashboardLayout role="patient" title="Patient Dashboard" subtitle="Your consultations, payments and care history at a glance.">
      {state === "loading" && <Loading text="Loading your care overview..." />}
      {state === "error" && <ErrorState message={error} onRetry={() => window.location.reload()} />}
      {state === "ready" && (
        <>
          <div className="grid-4">
            <StatCard label="Total appointments" value={appointments.length} icon={CalendarCheck} hint="All time" />
            <StatCard label="Active consultations" value={active.length} icon={Stethoscope} tone="accent" hint="Pending, confirmed or in progress" />
            <StatCard label="Completed visits" value={completed.length} icon={CheckCircle2} tone="success" hint="Consultations finished" />
            <StatCard label="Verified payments" value={formatPrice(paidTotal, currency)} icon={CreditCard} tone="success" hint="Backend-confirmed transactions" />
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>Upcoming consultations</h2>
                <p className="muted" style={{ margin: 0 }}>Appointments are confirmed after backend payment verification.</p>
              </div>
              <div className="button-row">
                <Link href="/dashboard/patient/appointments" className="btn btn-outline btn-small">All appointments</Link>
                <Link href="/doctors" className="btn btn-primary btn-small"><CalendarPlus size={14} /> Book a specialist</Link>
              </div>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No upcoming consultations"
                description="Find a verified specialist and reserve an available consultation slot."
                action={<Link href="/doctors" className="btn btn-primary btn-small">Find Specialists</Link>}
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Specialist</th>
                      <th>Date &amp; time</th>
                      <th>Mode</th>
                      <th>Fee</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcoming.slice(0, 6).map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.doctorName}</strong><br /><span className="muted">{item.doctorDepartment}</span></td>
                        <td>{formatDate(item.date)} · {item.startTimeLabel}</td>
                        <td>{item.mode}</td>
                        <td>{formatPrice(item.fee, item.currency)}</td>
                        <td><StatusBadge value={item.status} /></td>
                        <td><StatusBadge value={item.paymentStatus} /></td>
                        <td>
                          {item.paymentStatus !== "paid" ? (
                            <PayButton appointmentId={item.id} />
                          ) : (
                            <Link href="/dashboard/patient/appointments" className="btn btn-outline btn-small">Details</Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>Recent payment history</h2>
              <Link href="/dashboard/patient/payments" className="btn btn-link">View all transactions</Link>
            </div>
            {transactions.length === 0 ? (
              <EmptyState icon={CreditCard} title="No transactions yet" description="Your payment receipts will appear here once you complete a consultation payment." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Booking reference</th><th>Specialist</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Receipt</th></tr>
                  </thead>
                  <tbody>
                    {transactions.slice(0, 5).map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.bookingReference}</strong></td>
                        <td>{t.doctorName}</td>
                        <td>{t.gateway}</td>
                        <td>{formatPrice(t.amount, t.currency)}</td>
                        <td><StatusBadge value={t.status} /></td>
                        <td>{t.status === "paid" ? <ReceiptButton transaction={t} /> : <span className="muted">—</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
