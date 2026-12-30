import { Award, Building2, CheckCircle2, HeartHandshake, ShieldCheck, Target } from "lucide-react";
import { SAMPLE_ADVISORY_TEAM, SAMPLE_PARTNER_CENTERS } from "@/lib/constants";

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">About CareSync</span>
          <h1>Clearer access to verified specialist care</h1>
          <p>
            CareSync is a role-based telehealth and specialist booking platform designed to make doctor
            discovery, schedule management and care coordination transparent for patients, clinicians and administrators.
          </p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="grid-2">
            <div className="card">
              <span className="department-icon" style={{ marginBottom: 14 }}><Target size={22} /></span>
              <h2>Our vision</h2>
              <p>
                A healthcare booking experience where patients can confidently find verified specialists,
                understand consultation fees upfront and manage appointments without confusion or duplicate bookings.
              </p>
            </div>
            <div className="card">
              <span className="department-icon" style={{ marginBottom: 14 }}><HeartHandshake size={22} /></span>
              <h2>Our mission</h2>
              <p>
                To connect patients with credential-reviewed doctors, clinics and diagnostic centers through
                reliable scheduling, verified payments, digital prescriptions and role-specific management tools.
              </p>
            </div>
          </div>

          <div className="section-head" style={{ marginTop: 48 }}>
            <div>
              <span className="eyebrow">Clinical Standards</span>
              <h2>How verification works</h2>
            </div>
          </div>
          <ul className="grid-3" style={{ listStyle: "none", padding: 0, margin: 0, gap: 20 }}>
            {[
              ["License review", "Operators submit a medical license number and supporting document URL for administrator inspection."],
              ["Approval gate", "Only administrator-approved, non-suspended doctor profiles appear in the public catalog."],
              ["Patient privacy", "Patient symptoms and medical history are visible only to the treating specialist and the patient."],
            ].map(([title, description]) => (
              <li key={title} className="card">
                <CheckCircle2 size={22} style={{ color: "var(--primary)", marginBottom: 10 }} />
                <h3>{title}</h3>
                <p style={{ margin: 0, fontSize: "0.88rem" }}>{description}</p>
              </li>
            ))}
          </ul>

          <div className="grid-2" style={{ marginTop: 48 }}>
            <div className="card">
              <span className="eyebrow"><Award size={15} /> Healthcare Advisory Team</span>
              <h3>Sample advisory roles</h3>
              <span className="sample-flag" style={{ marginBottom: 14 }}>Sample content — not real CareSync advisors</span>
              <ul className="info-list">
                {SAMPLE_ADVISORY_TEAM.map((member) => (
                  <li key={member.name}><ShieldCheck size={16} /> <span><strong>{member.name}</strong><br />{member.role}</span></li>
                ))}
              </ul>
            </div>

            <div className="card">
              <span className="eyebrow"><Building2 size={15} /> Partner Medical Centers</span>
              <h3>Sample partner centers</h3>
              <span className="sample-flag" style={{ marginBottom: 14 }}>Sample content — not real CareSync partners</span>
              <ul className="info-list">
                {SAMPLE_PARTNER_CENTERS.map((center) => (
                  <li key={center}><Building2 size={16} /> {center}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
