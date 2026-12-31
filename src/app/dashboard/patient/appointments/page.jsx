"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, ExternalLink, Star } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import PayButton from "@/components/PayButton";
import ReceiptButton from "@/components/ReceiptButton";
import PrescriptionButton from "@/components/PrescriptionButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { APPOINTMENT_STATUS } from "@/lib/constants";

function RatingForm({ appointment, onSaved }) {
  const toast = useToast();
  const [rating, setRating] = useState(appointment.rating || 5);
  const [feedback, setFeedback] = useState(appointment.feedback || "");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiRequest(`/api/appointments/me/${appointment.id}/rating`, {
        method: "PATCH",
        body: JSON.stringify({ rating: Number(rating), feedback }),
      });
      toast.success("Thank you for sharing your feedback.");
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="callout" style={{ marginTop: 12 }}>
      <h4>{appointment.rating ? "Update your feedback" : "Rate this consultation"}</h4>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor={`rating-${appointment.id}`}>Rating (1–5)</label>
          <select id={`rating-${appointment.id}`} value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value > 1 ? "s" : ""}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor={`feedback-${appointment.id}`}>Feedback (optional)</label>
          <input id={`feedback-${appointment.id}`} value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={2000} placeholder="How was your consultation?" />
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-small" disabled={busy}>
        <Star size={14} /> {busy ? "Saving..." : appointment.rating ? "Update Feedback" : "Submit Feedback"}
      </button>
    </form>
  );
}

export default function PatientAppointmentsPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(() => {
    setState("loading");
    Promise.all([apiRequest("/api/appointments/me"), apiRequest("/api/payments/me")])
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

  useEffect(load, [load]);

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/appointments/me/${cancelTarget.id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ reason: "Cancelled by patient" }),
      });
      toast.success("Appointment cancelled and slot released.");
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
    <DashboardLayout role="patient" title="My Appointments" subtitle="Track booking status, complete payments and access consultation notes.">
      {state === "loading" && <Loading text="Loading your appointments..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <>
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
                    <span style={{ opacity: 0.75 }}>
                      ({status === "all" ? appointments.length : appointments.filter((a) => a.status === status).length})
                    </span>
                  </button>
                ))}
              </div>
              <Link href="/doctors" className="btn btn-primary btn-small">Book a Consultation</Link>
            </div>

            {visible.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No appointments in this view"
                description="Reserve a slot with a verified specialist to see it here."
                action={<Link href="/doctors" className="btn btn-primary btn-small">Find Specialists</Link>}
              />
            ) : (
              <div style={{ display: "grid", gap: 14 }}>
                {visible.map((item) => {
                  const receipt = transactions.find(
                    (t) => t.appointmentId === item.id && t.status === "paid"
                  );
                  const isOpen = expanded === item.id;
                  return (
                    <div key={item.id} className="card" style={{ boxShadow: "none" }}>
                      <div className="panel-head" style={{ marginBottom: 10 }}>
                        <div>
                          <h3>{item.doctorName}</h3>
                          <p className="muted" style={{ margin: 0 }}>
                            {item.doctorDepartment} · {formatDate(item.date)} at {item.startTimeLabel}–{item.endTimeLabel} · {item.mode}
                          </p>
                        </div>
                        <div className="button-row">
                          <StatusBadge value={item.status} />
                          <StatusBadge value={item.paymentStatus} />
                        </div>
                      </div>
                      <div className="detail-list" style={{ margin: "10px 0" }}>
                        <div><span>Booking reference</span><strong>{item.bookingReference || "Assigned after payment"}</strong></div>
                        <div><span>Consultation fee</span><strong>{formatPrice(item.fee, item.currency)}</strong></div>
                        <div><span>Clinic</span><strong>{item.clinicName || "Online consultation"}</strong></div>
                        <div><span>Attendance</span><strong>{item.attendance}</strong></div>
                      </div>
                      <div className="button-row">
                        <button type="button" className="btn btn-ghost btn-small" onClick={() => setExpanded(isOpen ? null : item.id)}>
                          {isOpen ? "Hide details" : "View details"}
                        </button>
                        {item.paymentStatus !== "paid" && item.status === "pending" && (
                          <PayButton appointmentId={item.id} />
                        )}
                        {receipt && <ReceiptButton transaction={receipt} />}
                        {(item.prescription || item.status === "completed") && (
                          <PrescriptionButton appointment={item} />
                        )}
                        {["pending", "confirmed"].includes(item.status) && (
                          <button type="button" className="btn btn-outline btn-small" onClick={() => setCancelTarget(item)}>
                            Cancel appointment
                          </button>
                        )}
                      </div>

                      {isOpen && (
                        <div style={{ marginTop: 14 }}>
                          <div className="callout">
                            <p><strong>Symptoms / reason:</strong> {item.symptoms || "Not provided"}</p>
                            <p style={{ marginBottom: 0 }}><strong>Prescription / notes:</strong> {item.prescription || "Not yet added by the specialist."}</p>
                            {item.consultationNotesUrl && (
                              <a href={item.consultationNotesUrl} target="_blank" rel="noopener noreferrer" className="btn-link">
                                <ExternalLink size={14} /> Open specialist notes attachment
                              </a>
                            )}
                            {item.cancellationReason && <p className="muted" style={{ marginBottom: 0 }}>Cancellation reason: {item.cancellationReason}</p>}
                          </div>
                          {item.status === "completed" && <RatingForm appointment={item} onSaved={load} />}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <ConfirmDialog
            open={Boolean(cancelTarget)}
            title="Cancel this appointment?"
            description={
              cancelTarget?.paymentStatus === "paid"
                ? `Cancel your ${formatDate(cancelTarget?.date)} consultation with ${cancelTarget?.doctorName}? Paid Stripe appointments will be refunded automatically when possible. Paid SSLCommerz appointments require manual refund through support before cancellation. The slot will be released after a successful cancellation.`
                : `Cancel your ${formatDate(cancelTarget?.date)} consultation with ${cancelTarget?.doctorName}? The reserved slot will be released and any pending payment will be marked cancelled.`
            }
            confirmLabel="Cancel appointment"
            danger
            busy={cancelling}
            onConfirm={confirmCancel}
            onClose={() => setCancelTarget(null)}
          />
        </>
      )}
    </DashboardLayout>
  );
}
