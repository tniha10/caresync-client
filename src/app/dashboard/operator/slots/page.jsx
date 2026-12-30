"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarPlus, Pencil, Plus, Trash2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { CONSULTATION_MODES } from "@/lib/constants";
import { useDoctorProfile } from "@/hooks/useDoctorProfile";

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function maxDateString() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 90);
  return date.toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  date: todayString(),
  startTime: "09:00",
  endTime: "09:30",
  fee: "",
  mode: CONSULTATION_MODES[0],
};

export default function OperatorSlotsPage() {
  const toast = useToast();
  const { doctor, loading: doctorLoading } = useDoctorProfile();
  const [slots, setSlots] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSlots = useCallback(async () => {
    if (!doctor) return;
    setState("loading");
    try {
      const result = await apiRequest(`/api/slots?doctorId=${encodeURIComponent(doctor.id)}`);
      setSlots(result.slots || []);
      setState("ready");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  }, [doctor]);

  useEffect(() => {
    if (doctor) loadSlots();
  }, [doctor, loadSlots]);

  const setField = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  function startEdit(slot) {
    setEditingId(slot.id);
    setForm({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      fee: String(slot.fee),
      mode: slot.mode,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, fee: doctor?.consultationFee ? String(doctor.consultationFee) : "" });
  }

  useEffect(() => {
    if (doctor?.consultationFee && !editingId) {
      setForm((prev) => ({ ...prev, fee: String(doctor.consultationFee) }));
    }
  }, [doctor, editingId]);

  async function handleSubmit(event) {
    event.preventDefault();
    const [sh, sm] = form.startTime.split(":").map(Number);
    const [eh, em] = form.endTime.split(":").map(Number);
    const duration = eh * 60 + em - (sh * 60 + sm);
    if (duration < 15 || duration > 480) {
      toast.error("Consultation duration must be between 15 minutes and 8 hours.");
      return;
    }

    const payload = {
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      fee: Number(form.fee),
      mode: form.mode,
    };

    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/slots/${editingId}`, { method: "PATCH", body: JSON.stringify(payload) });
        toast.success("Slot updated.");
      } else {
        await apiRequest("/api/slots", { method: "POST", body: JSON.stringify(payload) });
        toast.success("New consultation slot published.");
      }
      resetForm();
      loadSlots();
    } catch (err) {
      toast.error(err.message);
      if (err.status === 409) loadSlots();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/slots/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Available slot removed.");
      setDeleteTarget(null);
      loadSlots();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }

  const unavailable = doctorLoading || doctor?.verificationStatus !== "approved";

  return (
    <DashboardLayout role="operator" title="Manage Slots" subtitle="Publish consultation times. doctorId is derived from your session.">
      {unavailable ? (
        <div className="callout callout-warning">
          <p style={{ marginBottom: 12 }}>
            Slot management is available after administrator approval of your doctor profile.
          </p>
          <Link href="/dashboard/operator/profile" className="btn btn-primary btn-small">Open Doctor Profile</Link>
        </div>
      ) : (
        <>
          <div className="form-card">
            <div className="panel-head">
              <div>
                <h2><CalendarPlus size={20} /> {editingId ? "Edit available slot" : "Add consultation slot"}</h2>
                <p className="muted" style={{ margin: 0 }}>Overlapping and duplicate slots are rejected by the server (HTTP 409).</p>
              </div>
              {editingId && <button type="button" className="btn btn-ghost btn-small" onClick={resetForm}>Cancel edit</button>}
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="slot-date">Date</label>
                  <input id="slot-date" type="date" min={todayString()} max={maxDateString()} value={form.date} onChange={setField("date")} required />
                </div>
                <div className="form-group">
                  <label htmlFor="slot-mode">Consultation mode</label>
                  <select id="slot-mode" value={form.mode} onChange={setField("mode")}>
                    {CONSULTATION_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="slot-start">Start time (24h)</label>
                  <input id="slot-start" type="time" value={form.startTime} onChange={setField("startTime")} required />
                </div>
                <div className="form-group">
                  <label htmlFor="slot-end">End time (24h)</label>
                  <input id="slot-end" type="time" value={form.endTime} onChange={setField("endTime")} required />
                </div>
                <div className="form-group">
                  <label htmlFor="slot-fee">Consultation fee</label>
                  <input id="slot-fee" type="number" min="1" step="0.01" value={form.fee} onChange={setField("fee")} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Plus size={16} /> {saving ? "Saving..." : editingId ? "Save Changes" : "Publish Slot"}
              </button>
            </form>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>Open slots ({slots.length})</h2>
              <button type="button" className="btn btn-outline btn-small" onClick={loadSlots}>Refresh</button>
            </div>
            {state === "loading" && <Loading text="Loading your slots..." />}
            {state === "error" && <ErrorState message={error} onRetry={loadSlots} />}
            {state === "ready" && slots.length === 0 && (
              <EmptyState icon={CalendarPlus} title="No open slots" description="Publish a consultation time above so patients can reserve it." />
            )}
            {state === "ready" && slots.length > 0 && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Date</th><th>Time</th><th>Mode</th><th>Fee</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {slots.map((slot) => (
                      <tr key={slot.id}>
                        <td>{formatDate(slot.date)}</td>
                        <td>{slot.startTimeLabel} – {slot.endTimeLabel}</td>
                        <td>{slot.mode}</td>
                        <td>{formatPrice(slot.fee)}</td>
                        <td>{slot.status}</td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="btn btn-outline btn-small" onClick={() => startEdit(slot)}><Pencil size={13} /> Edit</button>
                            <button type="button" className="btn btn-danger btn-small" onClick={() => setDeleteTarget(slot)}><Trash2 size={13} /> Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <ConfirmDialog
            open={Boolean(deleteTarget)}
            title="Remove this slot?"
            description={`Delete the ${formatDate(deleteTarget?.date)} ${deleteTarget?.startTimeLabel}–${deleteTarget?.endTimeLabel} slot? Only available slots can be deleted.`}
            confirmLabel="Delete slot"
            danger
            busy={deleting}
            onConfirm={confirmDelete}
            onClose={() => setDeleteTarget(null)}
          />
        </>
      )}
    </DashboardLayout>
  );
}
