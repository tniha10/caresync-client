"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useToast } from "./ToastProvider";

export default function PayButton({ appointmentId, label = "Pay Now", className = "btn btn-primary btn-small", onError }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function startPayment() {
    setBusy(true);
    try {
      const result = await apiRequest("/api/payments/init", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });
      if (!result?.url) {
        throw new Error("The payment gateway did not return a checkout URL.");
      }
      window.location.assign(result.url);
    } catch (error) {
      toast.error(error.message);
      if (typeof onError === "function") onError(error);
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} onClick={startPayment} disabled={busy}>
      <CreditCard size={14} /> {busy ? "Starting checkout..." : label}
    </button>
  );
}
