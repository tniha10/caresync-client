"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock3, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ReceiptButton from "@/components/ReceiptButton";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDateTime, formatPrice, label } from "@/lib/format";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const toast = useToast();
  const sessionId = searchParams.get("session_id");
  const reference = searchParams.get("ref");

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState("");

  const verify = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [myPayments, sessionResult] = await Promise.all([
        apiRequest("/api/payments/me"),
        sessionId
          ? apiRequest(`/api/payments/session/${encodeURIComponent(sessionId)}`)
          : Promise.resolve(null),
      ]);
      const list = myPayments.transactions || [];
      const match =
        list.find((item) => reference && item.bookingReference === reference) ||
        list.find((item) => sessionId && item.gatewaySessionId === sessionId) ||
        null;
      setSession(sessionResult);
      setTransaction(match);
    } catch (err) {
      setError(err.message || "Could not read your payment status.");
    } finally {
      setLoading(false);
    }
  }, [sessionId, reference]);

  useEffect(() => {
    verify();
  }, [verify]);

  const paid = transaction?.status === "paid" || session?.paymentStatus === "paid";

  return (
    <DashboardLayout role="user" title="Payment Status" subtitle="Read-only verification from the CareSync backend.">
      <div className="narrow-card form-card">
        {loading ? (
          <Loading text="Checking your payment status with the backend..." />
        ) : error ? (
          <>
            <div className="notice-icon notice-icon-error">!</div>
            <h2>Verification unavailable</h2>
            <p className="muted">{error}</p>
            <div className="button-row" style={{ marginTop: 18 }}>
              <button type="button" className="btn btn-primary" onClick={verify}><RefreshCw size={15} /> Retry</button>
              <Link href="/dashboard/patient/appointments" className="btn btn-outline">My Appointments</Link>
            </div>
          </>
        ) : (
          <>
            <div className="notice-icon">{paid ? <CheckCircle2 size={28} /> : <Clock3 size={28} />}</div>
            <h2>{paid ? "Payment confirmed" : "Payment is still processing"}</h2>
            <p className="muted">
              {paid
                ? "The payment gateway and CareSync backend have confirmed this transaction. Your appointment is now confirmed."
                : "Your browser redirect is not treated as proof of payment. The appointment will be confirmed only after the backend receives gateway verification."}
            </p>

            {(transaction || session) && (
              <div className="detail-list">
                {transaction?.bookingReference && (
                  <div><span>Booking reference</span><strong>{transaction.bookingReference}</strong></div>
                )}
                {transaction?.transactionId && (
                  <div><span>Transaction ID</span><strong>{transaction.transactionId}</strong></div>
                )}
                {transaction && (
                  <div><span>Gateway</span><strong>{label(transaction.gateway)}</strong></div>
                )}
                {transaction && (
                  <div><span>Backend status</span><strong><StatusBadge value={transaction.status} /></strong></div>
                )}
                {transaction && (
                  <div><span>Amount</span><strong>{formatPrice(transaction.amount, transaction.currency)}</strong></div>
                )}
                {transaction?.doctorName && (
                  <div><span>Specialist</span><strong>{transaction.doctorName}</strong></div>
                )}
                {transaction?.verifiedAt && (
                  <div><span>Confirmed at</span><strong>{formatDateTime(transaction.verifiedAt)}</strong></div>
                )}
                {session?.id && (
                  <div><span>Stripe session</span><strong>{session.id}</strong></div>
                )}
                {session?.paymentStatus && (
                  <div><span>Gateway payment status</span><strong>{label(session.paymentStatus)}</strong></div>
                )}
              </div>
            )}

            <div className="button-row" style={{ marginTop: 18 }}>
              {paid && transaction && <ReceiptButton transaction={transaction} className="btn btn-primary" />}
              <button type="button" className="btn btn-outline" onClick={() => { verify(); toast.info("Payment status refreshed."); }}>
                <RefreshCw size={15} /> Refresh status
              </button>
              <Link href="/dashboard/patient/appointments" className="btn btn-ghost">View My Appointments</Link>
              <Link href="/doctors" className="btn btn-ghost">Find Specialists</Link>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<Loading text="Loading payment status..." />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
