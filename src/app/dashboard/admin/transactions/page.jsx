"use client";

import { useCallback, useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDateTime, formatPrice, label } from "@/lib/format";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setState("loading");
    apiRequest("/api/admin/transactions")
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

  const paid = transactions.filter((t) => t.status === "paid");
  const total = paid.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const currency = paid[0]?.currency || "usd";

  return (
    <DashboardLayout role="admin" title="Transaction Audit" subtitle="Every gateway transaction recorded by the backend with verification timestamps.">
      {state === "loading" && <Loading text="Loading transaction audit..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <>
          <div className="callout">
            <strong>{paid.length} verified payments · {formatPrice(total, currency)} total</strong>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Records are created by backend payment verification (Stripe webhook or SSLCommerz validation), not client redirects.
            </p>
          </div>
          {transactions.length === 0 ? (
            <EmptyState icon={Wallet} title="No transactions recorded yet" description="Gateway payments will appear here after verification." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Booking reference</th><th>Transaction ID</th><th>Patient</th><th>Doctor</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Timestamp</th></tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td><strong>{t.bookingReference}</strong></td>
                      <td className="muted">{t.transactionId || "—"}</td>
                      <td>{t.patientName}<br /><span className="muted">{t.patientEmail}</span></td>
                      <td>{t.doctorName}</td>
                      <td>{label(t.gateway)}</td>
                      <td>{formatPrice(t.amount, t.currency)}</td>
                      <td><StatusBadge value={t.status} /></td>
                      <td>{formatDateTime(t.verifiedAt || t.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
