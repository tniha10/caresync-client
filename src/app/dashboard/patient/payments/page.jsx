"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import ReceiptButton from "@/components/ReceiptButton";
import { apiRequest } from "@/lib/api";
import { formatDate, formatDateTime, formatPrice, label } from "@/lib/format";

const STATUSES = ["all", "paid", "pending", "failed", "cancelled", "refunded"];

export default function PatientPaymentsPage() {
  const [transactions, setTransactions] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(() => {
    setState("loading");
    apiRequest("/api/payments/me")
      .then((result) => {
        setTransactions(result.transactions || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  useEffect(load, [load]);

  const visible = filter === "all" ? transactions : transactions.filter((t) => t.status === filter);
  const paid = transactions.filter((t) => t.status === "paid");
  const total = paid.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const currency = paid[0]?.currency || "usd";

  return (
    <DashboardLayout role="patient" title="Payment History" subtitle="Backend-verified transactions and downloadable receipts.">
      {state === "loading" && <Loading text="Loading payment history..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <>
          <div className="callout">
            <strong>{paid.length} confirmed payment{paid.length === 1 ? "" : "s"} · Total {formatPrice(total, currency)}</strong>
            <p style={{ margin: "4px 0 0" }} className="muted">
              Receipts are generated from transaction records written by the backend gateway verification, never from a browser redirect.
            </p>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div className="button-row">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`btn ${filter === status ? "btn-primary" : "btn-outline"} btn-small`}
                    onClick={() => setFilter(status)}
                  >
                    {label(status)}
                  </button>
                ))}
              </div>
            </div>

            {visible.length === 0 ? (
              <EmptyState icon={CreditCard} title="No transactions in this view" description="Completed consultation payments will appear here." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Booking reference</th>
                      <th>Transaction ID</th>
                      <th>Specialist</th>
                      <th>Consultation</th>
                      <th>Gateway</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Confirmed</th>
                      <th>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.bookingReference}</strong></td>
                        <td className="muted">{t.transactionId || "—"}</td>
                        <td>{t.doctorName}</td>
                        <td>{formatDate(t.appointmentDate)} {t.appointmentTime} · {label(t.mode)}</td>
                        <td>{label(t.gateway)}</td>
                        <td>{formatPrice(t.amount, t.currency)}</td>
                        <td><StatusBadge value={t.status} /></td>
                        <td>{formatDateTime(t.verifiedAt || t.createdAt)}</td>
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
