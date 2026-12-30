"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { APPOINTMENT_STATUS } from "@/lib/constants";

export default function AdminAppointmentsPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    setState("loading");
    apiRequest("/api/admin/appointments")
      .then((result) => {
        setAppointments(result.appointments || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  useEffect(load, [load]);

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/admin/appointments/${cancelTarget.id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ reason: "Cancelled by administrator" }),
      });
      toast.success("Appointment cancelled. Paid Stripe payments are refunded automatically.");
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  }

  const visible = filter === "all" ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <DashboardLayout role="admin" title="All Appointments" subtitle="Platform-wide booking oversight and administrative cancellation with Stripe refund handling.">
      {state === "loading" && <Loading text="Loading appointments..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <div className="panel">
          <div className="panel-head">
            <div className="button-row">
              {["all", ...APPOINTMENT_STATUS].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`btn ${filter === status ? "btn-primary" : "btn-outline"} btn-small`}
                  onClick={() => setFilter(status)}
                >
                  {status === "all" ? "All" : status.replace("-", " ")}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-outline btn-small" onClick={load}>Refresh</button>
          </div>

          {visible.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No appointments in this view" description="Bookings made across CareSync will appear here." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Reference</th><th>Patient</th><th>Specialist</th><th>Date</th><th>Fee</th><th>Status</th><th>Payment</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {visible.map((item) => (
                    <tr key={item.id}>
                      <td>{item.bookingReference || "—"}</td>
                      <td><strong>{item.patientName}</strong><br /><span className="muted">{item.patientEmail}</span></td>
                      <td>{item.doctorName}</td>
                      <td>{formatDate(item.date)} · {item.startTimeLabel}<br /><span className="muted">{item.mode}</span></td>
                      <td>{formatPrice(item.fee)}</td>
                      <td><StatusBadge value={item.status} /></td>
                      <td><StatusBadge value={item.paymentStatus} /></td>
                      <td>
                        {!["cancelled", "completed"].includes(item.status) && (
                          <button type="button" className="btn btn-danger btn-small" onClick={() => setCancelTarget(item)}>
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        description={`Cancel ${cancelTarget?.patientName}'s consultation with ${cancelTarget?.doctorName} on ${formatDate(cancelTarget?.date)}? Paid Stripe transactions are refunded; paid SSLCommerz transactions require a manual refund first.`}
        confirmLabel="Cancel appointment"
        danger
        busy={cancelling}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
