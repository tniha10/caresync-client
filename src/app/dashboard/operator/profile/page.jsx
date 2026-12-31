"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, FileCheck2, Save } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import StatusBadge from "@/components/StatusBadge";
import DocumentUpload from "@/components/DocumentUpload";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { DEPARTMENTS } from "@/lib/constants";
import { useDoctorProfile } from "@/hooks/useDoctorProfile";

const EMPTY = {
  department: DEPARTMENTS[0],
  specialty: "",
  licenseNumber: "",
  location: "",
  consultationFee: "",
  clinicName: "",
  clinicAffiliation: "",
  experienceYears: "",
  bio: "",
  licenseDocumentUrl: "",
  certificateUrls: "",
};

export default function OperatorProfilePage() {
  const toast = useToast();
  const { doctor, loading, error, notFound, reload } = useDoctorProfile();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!doctor) return;
    setForm({
      department: doctor.department || DEPARTMENTS[0],
      specialty: doctor.specialty || "",
      licenseNumber: doctor.licenseNumber || "",
      location: doctor.location || "",
      consultationFee: doctor.consultationFee ? String(doctor.consultationFee) : "",
      clinicName: doctor.clinicName || "",
      clinicAffiliation: doctor.clinicAffiliation || "",
      experienceYears: doctor.experienceYears != null ? String(doctor.experienceYears) : "",
      bio: doctor.bio || "",
      licenseDocumentUrl: doctor.licenseDocumentUrl || "",
      certificateUrls: Array.isArray(doctor.certificateUrls) ? doctor.certificateUrls.join("\n") : "",
    });
  }, [doctor]);

  const setField = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const addCertificateUrl = (url) => {
    if (!url) return;
    setForm((prev) => {
      const existing = prev.certificateUrls
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter(Boolean);
      if (existing.includes(url)) return prev;
      return { ...prev, certificateUrls: [...existing, url].join("\n") };
    });
  };

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.licenseDocumentUrl.trim()) {
      toast.error("A medical license document upload or URL is required.");
      return;
    }
    const isApproved = doctor?.verificationStatus === "approved";
    const certificates = form.certificateUrls
      .split(/[\n,]+/)
      .map((url) => url.trim())
      .filter(Boolean);

    const payload = {
      department: form.department,
      specialty: form.specialty.trim(),
      licenseNumber: form.licenseNumber.trim(),
      location: form.location.trim(),
      consultationFee: Number(form.consultationFee),
      licenseDocumentUrl: form.licenseDocumentUrl.trim(),
      certificateUrls: certificates,
      clinicName: form.clinicName.trim(),
      clinicAffiliation: form.clinicAffiliation.trim(),
      bio: form.bio.trim(),
      ...(form.experienceYears !== "" ? { experienceYears: Number(form.experienceYears) } : {}),
    };

    setSaving(true);
    try {
      if (isApproved) {
        await apiRequest("/api/doctors/me", { method: "PATCH", body: JSON.stringify(payload) });
        toast.success("Doctor profile updated.");
      } else {
        await apiRequest("/api/doctors/apply", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Application submitted for administrator review.");
      }
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout role="operator" title="Doctor Profile" subtitle="Credentials, verification status and public specialist details.">
      {loading && <Loading text="Loading your doctor profile..." />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (
        <>
          {!doctor ? (
            <div className="callout callout-warning">
              <h2>Complete your specialist application</h2>
              <p style={{ marginBottom: 0 }}>
                {notFound
                  ? "Your account does not have a doctor application yet. Submit your medical license and practice information below."
                  : "No doctor profile is linked to this account."}
              </p>
            </div>
          ) : (
            <div className="panel">
              <div className="panel-head">
                <div>
                  <h2>{doctor.name}</h2>
                  <p className="muted" style={{ margin: 0 }}>
                    {doctor.department} · License {doctor.licenseNumber} · Updated {formatDateTime(doctor.updatedAt || doctor.createdAt)}
                  </p>
                </div>
                <div className="button-row">
                  <StatusBadge value={doctor.verificationStatus} />
                  {doctor.verificationStatus === "approved" && <span className="badge badge-approved"><BadgeCheck size={13} /> Verified</span>}
                  {doctor.isSuspended && <StatusBadge value="cancelled" />}
                </div>
              </div>
              {doctor.verificationStatus !== "approved" && (
                <div className="callout callout-warning">
                  <p style={{ margin: 0 }}>
                    Slot management and patient queue tools unlock after an administrator approves your credentials.
                    {doctor.verificationNote ? ` Review note: ${doctor.verificationNote}` : ""}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="form-card">
            <div className="panel-head">
              <div>
                <h2>{doctor?.verificationStatus === "approved" ? "Edit public profile" : "Submit doctor application"}</h2>
                <p className="muted" style={{ margin: 0 }}>Name, email and profile image are synced from your account settings.</p>
              </div>
              <FileCheck2 size={24} className="verified-icon" />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="doc-department">Department</label>
                  <select id="doc-department" value={form.department} onChange={setField("department")} required>
                    {DEPARTMENTS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="doc-specialty">Specialty / title</label>
                  <input id="doc-specialty" value={form.specialty} onChange={setField("specialty")} placeholder="e.g. Interventional Cardiologist" maxLength={160} required />
                </div>
                <div className="form-group">
                  <label htmlFor="doc-license">Medical license number</label>
                  <input id="doc-license" value={form.licenseNumber} onChange={setField("licenseNumber")} placeholder="BMDC registration number" maxLength={100} required />
                </div>
                <div className="form-group">
                  <label htmlFor="doc-location">City / location</label>
                  <input id="doc-location" value={form.location} onChange={setField("location")} placeholder="Dhaka" maxLength={120} required />
                </div>
                <div className="form-group">
                  <label htmlFor="doc-fee">Default consultation fee</label>
                  <input id="doc-fee" type="number" min="1" step="0.01" value={form.consultationFee} onChange={setField("consultationFee")} required />
                </div>
                <div className="form-group">
                  <label htmlFor="doc-exp">Years of experience</label>
                  <input id="doc-exp" type="number" min="0" max="80" value={form.experienceYears} onChange={setField("experienceYears")} />
                </div>
                <div className="form-group">
                  <label htmlFor="doc-clinic">Clinic name</label>
                  <input id="doc-clinic" value={form.clinicName} onChange={setField("clinicName")} placeholder="Clinic or hospital" maxLength={160} />
                </div>
                <div className="form-group">
                  <label htmlFor="doc-affiliation">Clinic affiliation</label>
                  <input id="doc-affiliation" value={form.clinicAffiliation} onChange={setField("clinicAffiliation")} placeholder="Hospital / board affiliation" maxLength={160} />
                </div>
                <div className="form-group full">
                  <DocumentUpload
                    label="Medical license document"
                    required
                    value={form.licenseDocumentUrl}
                    onChange={(url) => setForm((prev) => ({ ...prev, licenseDocumentUrl: url }))}
                    hint="Upload a PNG/JPG/WebP scan of your medical license, or paste a secure URL (PDF links supported). Administrators review this before approval."
                  />
                </div>
                <div className="form-group full">
                  <DocumentUpload
                    label="Add certificate / credential document (optional)"
                    value=""
                    onChange={addCertificateUrl}
                    hint="Upload a certificate scan or paste a URL. Uploaded certificate URLs are added to the list below (max 8)."
                  />
                  <label htmlFor="doc-certificates" style={{ marginTop: 10 }}>Certificate document URLs (one per line, max 8)</label>
                  <textarea id="doc-certificates" value={form.certificateUrls} onChange={setField("certificateUrls")} placeholder="https://example.com/fellowship-certificate.pdf" />
                </div>
                <div className="form-group full">
                  <label htmlFor="doc-bio">Professional biography</label>
                  <textarea id="doc-bio" value={form.bio} onChange={setField("bio")} maxLength={2000} placeholder="Education, clinical focus and approach to care..." />
                </div>
              </div>

              <div className="button-row">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={16} /> {saving ? "Saving..." : doctor?.verificationStatus === "approved" ? "Save Profile" : "Submit Application"}
                </button>
                <Link href="/profile" className="btn btn-outline">Edit account image &amp; phone</Link>
              </div>
            </form>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
