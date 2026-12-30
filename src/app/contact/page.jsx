"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Mail, MapPin, PhoneCall, Send } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { EMERGENCY_HELPLINE, SUPPORT_HOTLINE } from "@/lib/constants";
import { useToast } from "@/components/ToastProvider";

export default function ContactPage() {
  const toast = useToast();
  const { data: session } = useSession();
  const user = session?.user;
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await apiRequest("/api/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setTicket(result.ticket);
      setForm((current) => ({ ...current, subject: "", message: "" }));
      toast.success(`Support ticket ${result.ticket.id.slice(-8)} submitted.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Contact &amp; Support</span>
          <h1>We&apos;re here to help</h1>
          <p>Submit a support ticket for booking, verification or payment questions. For urgent medical emergencies, use the emergency helpline immediately.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <div className="card">
            <h2>Submit a support ticket</h2>
            {!user && (
              <div className="callout callout-warning" style={{ marginBottom: 16 }}>
                Please <a href="/sign-in?redirect=/contact" style={{ textDecoration: "underline", color: "var(--primary)" }}>sign in</a> to submit a ticket.
              </div>
            )}
            {ticket && (
              <div className="callout" style={{ borderColor: "var(--success)", marginBottom: 16 }}>
                <CheckCircle2 size={18} style={{ color: "var(--success)", verticalAlign: "middle" }} />
                Ticket received: <strong>{ticket.subject}</strong> (status: {ticket.status}).
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="contact-name">Name</label>
                  <input id="contact-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={!user} />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-email">Email</label>
                  <input id="contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={!user} />
                </div>
                <div className="form-group full">
                  <label htmlFor="contact-subject">Subject</label>
                  <input id="contact-subject" required maxLength={200} placeholder="How can we help?" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} disabled={!user} />
                </div>
                <div className="form-group full">
                  <label htmlFor="contact-message">Message</label>
                  <textarea id="contact-message" required maxLength={3000} placeholder="Describe your question..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} disabled={!user} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={!user || submitting}>
                <Send size={16} /> {submitting ? "Submitting..." : "Submit Ticket"}
              </button>
            </form>
          </div>

          <div style={{ display: "grid", gap: 20 }}>
            <div className="card">
              <h3>Support channels</h3>
              <ul className="info-list">
                <li><PhoneCall size={17} /> <span><strong>Support hotline:</strong> {SUPPORT_HOTLINE}</span></li>
                <li><Mail size={17} /> <span><strong>Email:</strong> support@caresync.example</span></li>
                <li><MapPin size={17} /> <span><strong>Operations location:</strong> Dhaka, Bangladesh (sample)</span></li>
              </ul>
              <p className="hint" style={{ marginTop: 12 }}>Hotline and email shown are sample placeholders for local setup.</p>
            </div>

            <div className="callout callout-danger">
              <AlertTriangle size={18} style={{ verticalAlign: "middle", marginRight: 6 }} />
              <strong>Emergency helpline: {EMERGENCY_HELPLINE}</strong>
              <p style={{ margin: "8px 0 0", fontSize: "0.86rem" }}>
                If you experience chest pain, difficulty breathing, stroke signs, severe bleeding or any
                life-threatening symptom, call emergency services now. Do not wait for a CareSync booking.
              </p>
            </div>

            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <iframe
                className="map-frame"
                title="Sample CareSync operations location map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.36%2C23.72%2C90.44%2C23.79&layer=mapnik&marker=23.755%2C90.40"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
