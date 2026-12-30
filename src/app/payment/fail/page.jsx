"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

function PaymentFailContent() {
  const reason = useSearchParams().get("reason");

  return (
    <DashboardLayout role="user" title="Payment Not Completed" subtitle="Your appointment has not been confirmed.">
      <div className="narrow-card form-card">
        <div className="notice-icon notice-icon-error"><AlertTriangle size={28} /></div>
        <h2>We could not confirm this payment</h2>
        <p className="muted">
          {reason
            ? `Gateway message: ${reason}`
            : "The payment was declined, expired or cancelled at the gateway."}
        </p>
        <div className="callout callout-warning">
          <p style={{ margin: 0 }}>
            No appointment is confirmed by a browser redirect. Your reserved slot remains unpaid and
            will be released if you do not complete payment. You can retry payment from your appointments page.
          </p>
        </div>
        <div className="button-row" style={{ marginTop: 18 }}>
          <Link href="/dashboard/patient/appointments" className="btn btn-primary">Go to My Appointments</Link>
          <Link href="/contact" className="btn btn-outline">Contact Support</Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <PaymentFailContent />
    </Suspense>
  );
}
