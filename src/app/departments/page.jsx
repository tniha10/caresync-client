"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { publicRequest } from "@/lib/api";
import { DEPARTMENTS } from "@/lib/constants";
import DoctorCard from "@/components/DoctorCard";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";

const ICONS = {
  Cardiology: HeartPulse,
  Neurology: Brain,
  Pediatrics: Baby,
  Dermatology: Sparkles,
  Orthopedics: Bone,
  "General Medicine": Stethoscope,
};

const DESCRIPTIONS = {
  Cardiology: "Heart health, hypertension, rhythm concerns and preventive cardiac reviews.",
  Neurology: "Migraine, dizziness, nerve pain, sleep and neurological assessments.",
  Pediatrics: "Newborn and child wellness, vaccinations and common childhood conditions.",
  Dermatology: "Acne, eczema, rashes, hair loss and skin health guidance.",
  Orthopedics: "Joint pain, fractures, back care and sports injury rehabilitation.",
  "General Medicine": "Primary care, fever, routine check-ups and long-term health planning.",
};

export default function DepartmentsPage() {
  const [counts, setCounts] = useState({});
  const [selected, setSelected] = useState(DEPARTMENTS[0]);
  const [doctors, setDoctors] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    publicRequest("/api/doctors/departments")
      .then((data) => {
        const map = {};
        (data.departments || []).forEach((item) => { map[item.name] = item.doctorCount; });
        setCounts(map);
      })
      .catch(() => setCounts({}));
  }, []);

  useEffect(() => {
    setStatus("loading");
    publicRequest(`/api/doctors?department=${encodeURIComponent(selected)}&limit=3&sort=rating_desc`)
      .then((data) => {
        setDoctors(data.doctors || []);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, [selected]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Clinics &amp; Departments</span>
          <h1>Specialist care by department</h1>
          <p>Explore the six core medical departments on CareSync and see verified specialists available in each area.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="grid-3" style={{ marginBottom: 36 }}>
            {DEPARTMENTS.map((name) => {
              const Icon = ICONS[name];
              return (
                <button
                  key={name}
                  type="button"
                  className={`department-card ${selected === name ? "selected" : ""}`}
                  onClick={() => setSelected(name)}
                  style={{
                    textAlign: "left",
                    cursor: "pointer",
                    borderColor: selected === name ? "var(--primary)" : undefined,
                    boxShadow: selected === name ? "var(--shadow-lift)" : undefined,
                  }}
                  aria-pressed={selected === name}
                >
                  <span className="department-icon"><Icon size={22} /></span>
                  <h3>{name}</h3>
                  <p>{DESCRIPTIONS[name]}</p>
                  <span className="department-card-foot">
                    <span>{counts[name] ?? "—"} verified specialists</span>
                    <ArrowRight size={15} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>{selected} specialists</h2>
                <p className="muted" style={{ margin: 0 }}>Approved profiles published in the CareSync catalog.</p>
              </div>
              <Link href={`/doctors?department=${encodeURIComponent(selected)}`} className="btn btn-outline btn-small">
                See all in {selected} <ArrowRight size={15} />
              </Link>
            </div>
            {status === "loading" && <Loading text={`Loading ${selected} specialists...`} />}
            {status === "error" && <ErrorState message={error} />}
            {status === "ready" && doctors.length === 0 && (
              <div className="callout">No approved specialists in this department yet. Check back after verification or explore other departments.</div>
            )}
            {status === "ready" && doctors.length > 0 && (
              <div className="grid-3">{doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}</div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
