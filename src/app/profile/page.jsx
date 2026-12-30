"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, ShieldCheck } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import ImageUpload from "@/components/ImageUpload";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { label } from "@/lib/format";

export default function ProfilePage() {
  const router = useRouter();
  const toast = useToast();
  const { refetch } = useSession();
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", bio: "", image: "", role: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/api/users/me")
      .then((result) => {
        setForm({
          name: result.user.name || "",
          email: result.user.email || "",
          phone: result.user.phone || "",
          bio: result.user.bio || "",
          image: result.user.image || "",
          role: result.user.role || "",
        });
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  const setField = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          bio: form.bio.trim(),
          ...(form.image.trim() ? { image: form.image.trim() } : {}),
        }),
      });
      if (typeof refetch === "function") await refetch();
      toast.success("Profile updated.");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout role={form.role || undefined} title="Profile Settings" subtitle="Keep your personal and contact details up to date.">
      {state === "loading" && <Loading text="Loading your profile..." />}
      {state === "error" && <ErrorState message={error} onRetry={() => window.location.reload()} />}
      {state === "ready" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="form-card">
            <h2>Personal information</h2>
            <p className="muted">Your role, email and account access are managed securely by CareSync.</p>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="profile-name">Full name</label>
                <input id="profile-name" value={form.name} onChange={setField("name")} required maxLength={120} />
              </div>
              <div className="form-group">
                <label htmlFor="profile-email">Email</label>
                <input id="profile-email" type="email" value={form.email} disabled />
              </div>
              <div className="form-group">
                <label htmlFor="profile-role">Account role</label>
                <input id="profile-role" value={label(form.role)} disabled />
              </div>
              <div className="form-group">
                <label htmlFor="profile-phone">Phone number</label>
                <input id="profile-phone" type="tel" value={form.phone} onChange={setField("phone")} placeholder="+880 1XXX-XXXXXX" maxLength={30} />
              </div>
              <div className="form-group">
                <label htmlFor="profile-bio">Short bio</label>
                <textarea id="profile-bio" value={form.bio} onChange={setField("bio")} placeholder="Tell patients about your background or care preferences..." maxLength={1500} />
                <span className="hint">Shown as account context; doctor profiles are managed in the doctor dashboard.</span>
              </div>
              <ImageUpload label="Profile image" value={form.image} onChange={(url) => setForm((prev) => ({ ...prev, image: url }))} />
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>

          <div className="card">
            <span className="eyebrow"><ShieldCheck size={14} /> Account security</span>
            <h2>Your CareSync identity</h2>
            <ul className="info-list">
              <li><ShieldCheck size={16} /> Authentication is handled by Better Auth with HTTP-only session cookies.</li>
              <li><ShieldCheck size={16} /> API requests use short-lived JWTs validated on the Express server.</li>
              <li><ShieldCheck size={16} /> Role, email and block status cannot be changed from this form.</li>
            </ul>
            <div className="callout" style={{ marginTop: 18 }}>
              <p style={{ margin: 0 }}>
                Need to edit specialist credentials, license documents or consultation fees?
                {" "}<Link href="/dashboard/operator/profile" className="btn-link">Open Doctor Profile</Link>
                {" "}if you are a verified operator.
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
