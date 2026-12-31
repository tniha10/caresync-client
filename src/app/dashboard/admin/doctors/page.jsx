"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, FileCheck2, ShieldCheck, X } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { apiRequest, isStoredDocumentUrl, openProtectedDocument } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";

const FILTERS = ["all", "pending", "approved", "rejected"];

export default function AdminDoctorsPage() {
  const toast = useToast();
  const [doctors, setDoctors] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [reviewing, setReviewing] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [suspendTarget, setSuspendTarget] = useState(null);

  const load = useCallback(() => {
    setState("loading");
    apiRequest(`/api/admin/doctors${filter !== "all" ? `?status=${filter}` : ""}`)
      .then((result) => {
        setDoctors(result.doctors || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, [filter]);

  useEffect(load, [load]);

  async function review(status) {
    if (!reviewing) return;
    setBusy(`verify:${reviewing.id}`);
    try {
      await apiRequest(`/api/admin/doctors/${reviewing.id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ status, note }),
      });
      toast.success(`Doctor ${status}.`);
      setReviewing(null);
      setNote("");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  async function confirmSuspend() {
    if (!suspendTarget) return;
    const nextValue = !suspendTarget.isSuspended;
    setBusy(`suspend:${suspendTarget.id}`);
    try {
      await apiRequest(`/api/admin/doctors/${suspendTarget.id}/suspend`, {
        method: "PATCH",
        body: JSON.stringify({ isSuspended: nextValue }),
      });
      toast.success(nextValue ? "Doctor suspended." : "Doctor reactivated.");
      setSuspendTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  async function openDocument(url) {
    if (!url) return;
    if (isStoredDocumentUrl(url)) {
      try {
        await openProtectedDocument(url);
      } catch (err) {
        toast.error(err.message);
      }
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const visible = filter === "all" ? doctors : doctors.filter((d) => d.verificationStatus === filter);

  return (
    <DashboardLayout role="admin" title="Doctor Verification" subtitle="Review medical licenses, manage verification badges and suspensions.">
      {state === "loading" && <Loading text="Loading doctor applications..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <div className="panel">
          <div className="panel-head">
            <div className="button-row">
              {FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`btn ${filter === status ? "btn-primary" : "btn-outline"} btn-small`}
                  onClick={() => setFilter(status)}
                >
                  {status === "all" ? "All" : status}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-outline btn-small" onClick={load}>Refresh</button>
          </div>

          {visible.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No doctor records in this view" description="Submitted specialist applications will appear here." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Doctor</th><th>Department</th><th>License</th><th>Fee</th><th>Verification</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {visible.map((doc) => (
                    <tr key={doc.id}>
                      <td><strong>{doc.name}</strong><br /><span className="muted">{doc.email}</span></td>
                      <td>{doc.department}</td>
                      <td>{doc.licenseNumber}<br /><span className="muted">{formatDate(doc.createdAt)}</span></td>
                      <td>{formatPrice(doc.consultationFee)}</td>
                      <td>
                        <div className="button-row">
                          <StatusBadge value={doc.verificationStatus} />
                          {doc.isSuspended && <StatusBadge value="cancelled" />}
                          {doc.isSample && <span className="sample-flag">Sample</span>}
                        </div>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-small"
                            onClick={() => { setReviewing(doc); setNote(doc.verificationNote || ""); }}
                          >
                            <FileCheck2 size={13} /> Review
                          </button>
                          {doc.verificationStatus === "approved" && (
                            <button
                              type="button"
                              className={`btn ${doc.isSuspended ? "btn-primary" : "btn-danger"} btn-small`}
                              disabled={busy === `suspend:${doc.id}`}
                              onClick={() => setSuspendTarget(doc)}
                            >
                              {doc.isSuspended ? "Reactivate" : "Suspend"}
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
      )}

      {reviewing && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setReviewing(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="review-doctor-title">
            <div className="modal-head">
              <h2 id="review-doctor-title">Review {reviewing.name}</h2>
              <button type="button" className="icon-button" onClick={() => setReviewing(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <StatusBadge value={reviewing.verificationStatus} />
            <div className="detail-list">
              <div><span>Department</span><strong>{reviewing.department}</strong></div>
              <div><span>Specialty</span><strong>{reviewing.specialty}</strong></div>
              <div><span>License number</span><strong>{reviewing.licenseNumber}</strong></div>
              <div><span>Clinic / location</span><strong>{[reviewing.clinicName, reviewing.location].filter(Boolean).join(" · ")}</strong></div>
              <div><span>Consultation fee</span><strong>{formatPrice(reviewing.consultationFee)}</strong></div>
              <div><span>Experience</span><strong>{reviewing.experienceYears || 0} years</strong></div>
              <div><span>Account ID</span><strong>{reviewing.userId}</strong></div>
            </div>
            <div className="form-group">
              <label>License document for verification</label>
              {reviewing.licenseDocumentUrl ? (
                <button type="button" className="btn-link" onClick={() => openDocument(reviewing.licenseDocumentUrl)}>
                  <ExternalLink size={14} /> Open uploaded license document
                </button>
              ) : <p className="muted">No license document URL was provided.</p>}
            </div>
            {(reviewing.certificateUrls || []).length > 0 && (
              <div className="form-group">
                <label>Additional certificates</label>
                <div style={{ display: "grid", gap: 6 }}>
                  {reviewing.certificateUrls.map((url, index) => (
                    <button key={index} type="button" className="btn-link" onClick={() => openDocument(url)}>
                      <ExternalLink size={14} /> Certificate {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="form-group">
              <label htmlFor="verify-note">Review note</label>
              <textarea id="verify-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Reason for rejection or verification notes..." maxLength={1000} />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setReviewing(null)}>Close</button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={Boolean(busy)}
                onClick={() => review("rejected")}
              >
                Reject
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={Boolean(busy)}
                onClick={() => review("approved")}
              >
                Approve Specialist
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        title={suspendTarget?.isSuspended ? "Reactivate this doctor?" : "Suspend this doctor?"}
        description={
          suspendTarget?.isSuspended
            ? `Reactivate ${suspendTarget.name}'s public profile and operator tools.`
            : `Suspend ${suspendTarget?.name}? Their public listing and operator actions will be blocked until reactivated.`
        }
        confirmLabel={suspendTarget?.isSuspended ? "Reactivate" : "Suspend"}
        danger={!suspendTarget?.isSuspended}
        busy={Boolean(busy)}
        onConfirm={confirmSuspend}
        onClose={() => setSuspendTarget(null)}
      />
    </DashboardLayout>
  );
}
