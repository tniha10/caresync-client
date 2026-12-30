"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Baby,
  BadgeCheck,
  Bone,
  Brain,
  CalendarCheck,
  CreditCard,
  HeartPulse,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import { publicRequest } from "@/lib/api";
import { HOW_IT_WORKS, SAMPLE_PLATFORM_METRICS } from "@/lib/constants";
import DoctorCard from "@/components/DoctorCard";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import Loading from "@/components/Loading";
import TestimonialSlider from "@/components/TestimonialSlider";

const DEPARTMENT_CARDS = [
  { name: "Cardiology", icon: HeartPulse, description: "Heart health, blood pressure and preventive cardiac care." },
  { name: "Neurology", icon: Brain, description: "Headaches, dizziness, nerve and brain health concerns." },
  { name: "Pediatrics", icon: Baby, description: "Child wellness, growth checks and common childhood illnesses." },
  { name: "Dermatology", icon: Sparkles, description: "Skin, hair and nail conditions with specialist review." },
  { name: "Orthopedics", icon: Bone, description: "Joint, bone, spine and sports-related injuries." },
  { name: "General Medicine", icon: Stethoscope, description: "Everyday health concerns and preventive check-ups." },
];

const STEP_ICONS = [Search, CalendarCheck, CreditCard, Video];

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const loadFeatured = () => {
    setStatus("loading");
    publicRequest("/api/doctors?limit=3&sort=rating_desc")
      .then((data) => {
        setDoctors(data.doctors || []);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  };

  useEffect(loadFeatured, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const term = search.trim();
    router.push(term ? `/doctors?search=${encodeURIComponent(term)}` : "/doctors");
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <motion.div className="hero-copy hero-animate" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="eyebrow"><ShieldCheck size={15} /> Verified Specialist Care</span>
            <h1>Trusted specialists, <span>booked with clarity.</span></h1>
            <p>
              Search verified doctors by department, condition, city and fee. Compare consultation
              slots, pay securely and manage your care in one calm, dependable place.
            </p>

            <form className="hero-search" onSubmit={handleSearch} role="search">
              <Search size={18} style={{ alignSelf: "center", marginLeft: 10, color: "var(--muted)" }} />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search specialty, condition or city..."
                aria-label="Search doctors by specialty or city"
              />
              <button type="submit" className="btn btn-primary">Find Doctors</button>
            </form>

            <div className="hero-actions">
              <Link href="/doctors" className="btn btn-outline">Browse All Specialists <ArrowRight size={16} /></Link>
              <Link href="/ai-assistant" className="btn btn-ghost"><Sparkles size={16} /> AI Health Assistant</Link>
            </div>

            <div className="hero-trust">
              <span><BadgeCheck size={15} /> Verified credentials</span>
              <span><Video size={15} /> In-person &amp; online</span>
              <span><ShieldCheck size={15} /> Backend-verified payments</span>
            </div>
          </motion.div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-main">
              <div className="visual-head">
                <span className="visual-icon"><HeartPulse size={22} /></span>
                <div>
                  <strong>CareSync Consultation</strong>
                  <div className="muted-inline">Verified specialist network</div>
                </div>
              </div>
              <div className="hero-card-row"><span>Department</span><strong>Cardiology</strong></div>
              <div className="hero-card-row"><span>Consultation mode</span><strong>Online / In-Person</strong></div>
              <div className="hero-card-row"><span>Slot confirmation</span><strong style={{ color: "var(--success)" }}>Verified after payment</strong></div>
              <div className="hero-card-row"><span>Digital prescription</span><strong>Available after visit</strong></div>
            </div>
            <div className="hero-floating">
              <Activity size={20} style={{ color: "var(--primary)" }} />
              <span><strong>Clear scheduling</strong><br /><small className="muted">No double-booked slots</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Featured Medical Specialists</span>
              <h2>Care from verified professionals</h2>
              <p>Profiles shown are fetched live from MongoDB where approved doctors are published.</p>
            </div>
            <Link href="/doctors" className="btn btn-outline btn-small">View all specialists <ArrowRight size={15} /></Link>
          </div>

          {status === "loading" && <Loading text="Loading verified specialists..." />}
          {status === "error" && <ErrorState message={error} onRetry={loadFeatured} />}
          {status === "ready" && doctors.length === 0 && (
            <EmptyState
              title="No featured specialists yet"
              description="Approved doctor profiles will appear here once they are verified. You can also run the sample seed script for local development."
              action={<Link href="/doctors" className="btn btn-primary btn-small">Browse catalog</Link>}
            />
          )}
          {status === "ready" && doctors.length > 0 && (
            <div className="grid-3">{doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}</div>
          )}
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Browse by Department</span>
              <h2>Find the right area of care</h2>
              <p>Choose a department to see verified specialists and consultation fees.</p>
            </div>
          </div>
          <div className="grid-3">
            {DEPARTMENT_CARDS.map(({ name, icon: Icon, description }) => (
              <Link key={name} href={`/doctors?department=${encodeURIComponent(name)}`} className="department-card">
                <span className="department-icon"><Icon size={22} /></span>
                <h3>{name}</h3>
                <p>{description}</p>
                <span className="department-card-foot">Explore specialists <ArrowRight size={15} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">How CareSync Works</span>
              <h2>Four clear steps to your consultation</h2>
            </div>
          </div>
          <div className="grid-4">
            {HOW_IT_WORKS.map((step, index) => {
              const Icon = STEP_ICONS[index];
              return (
                <div key={step.step} className="step-card">
                  <span className="step-number">{step.step}</span>
                  <span className="department-icon" style={{ marginBottom: 12 }}><Icon size={20} /></span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Trust &amp; Patient Feedback</span>
              <h2>Transparent, dependable care coordination</h2>
              <p className="muted">The figures and feedback below are clearly labelled sample content for interface demonstration, not genuine CareSync platform statistics.</p>
            </div>
          </div>
          <div className="grid-3" style={{ marginBottom: 32 }}>
            {SAMPLE_PLATFORM_METRICS.map((metric) => (
              <div key={metric.label} className="card text-center">
                <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", color: "var(--primary)" }}>{metric.value}</strong>
                <p className="muted" style={{ margin: "6px 0 0", fontSize: "0.84rem" }}>{metric.label}</p>
              </div>
            ))}
          </div>
          <TestimonialSlider />
        </div>
      </section>

      <section className="section-tight">
        <div className="container card text-center" style={{ padding: "40px 24px" }}>
          <span className="eyebrow">Not sure where to start?</span>
          <h2>Describe your symptoms for initial guidance</h2>
          <p>CareSync&apos;s AI assistant suggests relevant departments and verified specialists. It is not a medical diagnosis.</p>
          <Link href="/ai-assistant" className="btn btn-primary"><Sparkles size={16} /> Open AI Health Assistant</Link>
        </div>
      </section>
    </>
  );
}
