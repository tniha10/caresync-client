"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, FileText, Save, Users, X } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import PrescriptionButton from "@/components/PrescriptionButton";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { useDoctorProfile } from "@/hooks/useDoctorProfile";

const STATUS_FILTERS = ["all", "pending", "confirmed", "in-progress", "completed", "cancelled"];

export default function OperatorPatientsPage() {
  const toast = useToast();
  const { doctor, loading: doctorLoading } = useDoctorProfile();
  const [appointments, setAppointments] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [prescription, setPrescription] = useState("");
  const [notesUrl, setNotesUrl] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    if (!doctor) return;
    setState("loading");
    try {
      const result = await apiRequest("/api/appointments/operator");
      setAppointments(result.appointments || []);
      setState("ready");
    } catch (err) {
      setError(err.message);
      setState("error");
    }
  }, [doctor]);

  useEffect(() => {
    if (doctor?.verificationStatus === "approved") load();
  }, [doctor, load]);

  const selected = appointments.find((item) => item.id === selectedId) || null;
  const canEditNotes = Boolean(selected && ["in-progress", "completed"].includes(selected.status));

  function openClinicalView(item) {
    setSelectedId(item.id);
    setPrescription(item.prescription || "");
    setNotesUrl(item.consultationNotesUrl || "");
  }

  async function updateField(item, path, body, successMessage) {
    setBusy(`${item.id}:${path}`);
    try {
      await apiRequest(`/api/appointments/operator/${item.id}/${path}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success(successMessage);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  async function savePrescription(event) {
    event.preventDefault();
    if (!selected || !canEditNotes) return;
    await updateField(
      selected,
      "prescription",
      { prescription, consultationNotesUrl: notesUrl.trim() },
      "Prescription and consultation notes saved."
    );
  }

  const visible = filter === "all" ? appointments : appointments.filter((item) => item.status === filter);
  const unavailable = doctorLoading || doctor?.verificationStatus !== "approved";

  return (
    <DashboardLayout role="operator" title="Patients Queue" subtitle="Attendance, consultation status, symptoms and digital prescriptions.">
      {unavailable ? (
        <div className="callout callout-warning">
          <p style={{ marginBottom: 12 }}>Patient queue access requires an approved doctor profile.</p>
          <Link href="/dashboard/operator/profile" className="btn btn-primary btn-small">Open Doctor Profile</Link>
        </div>
      ) : (
        <>
          <div className="panel">
            <div className="panel-head">
              <div className="button-row">
                {STATUS_FILTERS.map((status) => (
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
              <button type="button" className="btn btn-outline btn-small" onClick={load}>Refresh queue</button>
            </div>

            {state === "loading" && <Loading text="Loading patient queue..." />}
            {state === "error" && <ErrorState message={error} onRetry={load} />}
            {state === "ready" && visible.length === 0 && (
              <EmptyState icon={Users} title="No patients in this view" description="Booked consultations for your doctor profile will appear here." />
            )}
            {state === "ready" && visible.length > 0 && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Consultation</th>
                      <th>Symptoms</th>
                      <th>Status</th>
                      <th>Attendance</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.patientName}</strong><br />
                          <span className="muted">{item.patientEmail}</span>
                          {item.patientPhone && <><br /><span className="muted">{item.patientPhone}</span></>}
                        </td>
                        <td>
                          {formatDate(item.date)} · {item.startTimeLabel}<br />
                          <span className="muted">{item.mode} · {formatPrice(item.fee, item.currency)}</span><br />
                          <span className="muted"><StatusBadge value={item.paymentStatus} /></span>
                        </td>
                        <td style={{ maxWidth: 220 }}>
                          {item.symptoms ? String(item.symptoms).slice(0, 110) : "Not provided"}
                          {item.symptoms?.length > 110 ? "..." : ""}
                        </td>
                        <td><StatusBadge value={item.status} /></td>
                        <td>
                          {item.status !== "cancelled" ? (
                            <select
                              aria-label={`Attendance for ${item.patientName}`}
                              value={item.attendance}
                              disabled={busy === `${item.id}:attendance`}
                              onChange={(event) =>
                                updateField(item, "attendance", { attendance: event.target.value }, "Attendance updated.")
                              }
                            >
                              <option value="not-marked">Not marked</option>
                              <option value="present">Present</option>
                              <option value="absent">Absent</option>
                            </select>
                          ) : <span className="muted">—</span>}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="btn btn-outline btn-small" onClick={() => openClinicalView(item)}>
                              <FileText size={13} /> Clinical notes
                            </button>
                            {["pending", "confirmed"].includes(item.status) && (
                              <button
                                type="button"
                                className="btn btn-primary btn-small"
                                disabled={busy === `${item.id}:status`}
                                onClick={() => updateField(item, "status", { status: "in-progress" }, "Consultation started.")}
                              >
                                Start
                              </button>
                            )}
                            {item.status === "in-progress" && (
                              <button
                                type="button"
                                className="btn btn-primary btn-small"
                                disabled={busy === `${item.id}:status`}
                                onClick={() => updateField(item, "status", { status: "completed" }, "Consultation completed.")}
                              >
                                Complete
                              </button>
                            )}
                            {["pending", "confirmed"].includes(item.status) && (
                              <button
                                type="button"
                                className="btn btn-danger btn-small"
                                disabled={busy === `${item.id}:status`}
                                onClick={() => updateField(item, "status", { status: "cancelled" }, "Appointment cancelled and slot released.")}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {selected && (
            <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedId(null)}>
              <div className="modal" role="dialog" aria-modal="true" aria-labelledby="clinical-notes-title">
                <div className="modal-head">
                  <h2 id="clinical-notes-title"><ClipboardList size={20} /> {selected.patientName}</h2>
                  <button type="button" className="icon-button" onClick={() => setSelectedId(null)} aria-label="Close"><X size={18} /></button>
                </div>
                <p className="muted">
                  {formatDate(selected.date)} · {selected.startTimeLabel} · {selected.mode} · <StatusBadge value={selected.status} />
                </p>
                <div className="detail-list">
                  <div><span>Booking reference</span><strong>{selected.bookingReference || "—"}</strong></div>
                  <div><span>Attendance</span><strong>{selected.attendance}</strong></div>
                  <div><span>Symptoms</span><strong style={{ fontWeight: 500 }}>{selected.symptoms || "Not provided"}</strong></div>
                  <div><span>Medical history</span><strong style={{ fontWeight: 500 }}>{selected.medicalHistory || "Not provided"}</strong></div>
                  {selected.rating && <div><span>Patient rating</span><strong>{selected.rating} / 5</strong></div>}
                  {selected.feedback && <div><span>Patient feedback</span><strong style={{ fontWeight: 500 }}>{selected.feedback}</strong></div>}
                </div>

                <form onSubmit={savePrescription}>
                  {!canEditNotes && (
                    <p className="muted">
                      The consultation must be started before notes can be edited.
                    </p>
                  )}
                  <div className="form-group">
                    <label htmlFor="prescription-text">Prescription / consultation advice</label>
                    <textarea
                      id="prescription-text"
                      value={prescription}
                      onChange={(event) => setPrescription(event.target.value)}
                      maxLength={5000}
                      disabled={!canEditNotes}
                      placeholder="Record non-emergency clinical advice for this patient..."
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="notes-url">Consultation notes attachment URL (optional)</label>
                    <input
                      id="notes-url"
                      type="url"
                      value={notesUrl}
                      onChange={(event) => setNotesUrl(event.target.value)}
                      disabled={!canEditNotes}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="modal-actions">
                    <PrescriptionButton
                      appointment={{ ...selected, doctorName: doctor?.name }}
                      patientName={selected.patientName}
                    />
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={!canEditNotes || busy === `${selected.id}:prescription`}
                    >
                      <Save size={15} /> {busy === `${selected.id}:prescription` ? "Saving..." : "Save Notes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
