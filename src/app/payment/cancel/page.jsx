"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function PaymentCancelPage() {
  return (
    <DashboardLayout role="user" title="Payment Cancelled" subtitle="You returned before completing checkout.">
      <div className="narrow-card form-card">
        <div className="notice-icon notice-icon-error"><XCircle size={28} /></div>
        <h2>Checkout was cancelled</h2>
        <p className="muted">
          No payment was taken and your appointment remains unpaid. You can return to your appointments
          list to retry payment or cancel the reservation.
        </p>
        <div className="button-row" style={{ marginTop: 18 }}>
          <Link href="/dashboard/patient/appointments" className="btn btn-primary">Back to My Appointments</Link>
          <Link href="/doctors" className="btn btn-outline">Browse Specialists</Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
