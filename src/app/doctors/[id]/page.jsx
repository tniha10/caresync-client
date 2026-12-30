"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarDays, Clock, MapPin, ShieldCheck, Stethoscope, Video } from "lucide-react";
import { apiRequest, publicRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatPrice, initials, label } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import ErrorState from "@/components/ErrorState";
import Loading from "@/components/Loading";

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function maxDateString() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 90);
  return date.toISOString().slice(0, 10);
}

export default function DoctorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const { data: session } = useSession();
  const user = session?.user;

  const [doctor, setDoctor] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [date, setDate] = useState(todayString());
  const [slots, setSlots] = useState([]);
  const [slotStatus, setSlotStatus] = useState("idle");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [symptoms, setSymptoms] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    setStatus("loading");
    publicRequest(`/api/doctors/${id}`)
      .then((result) => {
        setDoctor(result.doctor);
        setStatus("ready");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, [id]);

  const loadSlots = useCallback(() => {
    if (!user || !doctor) return;
    setSlotStatus("loading");
    setSelectedSlot(null);
    apiRequest(`/api/slots?doctorId=${doctor.id}&date=${date}`)
      .then((result) => {
        setSlots(result.slots || []);
        setSlotStatus("ready");
      })
      .catch((err) => {
        toast.error(err.message);
        setSlotStatus("error");
      });
  }, [user, doctor, date, toast]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const handleBooking = async (event) => {
    event.preventDefault();
    if (!selectedSlot) {
      toast.error("Please select an available consultation slot.");
      return;
    }
    setBooking(true);
    try {
      await apiRequest("/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          slotId: selectedSlot.id,
          symptoms,
          medicalHistory,
        }),
      });
      toast.success("Slot reserved. Complete payment to confirm your appointment.");
      router.push("/dashboard/patient/appointments");
    } catch (err) {
      toast.error(err.message);
      loadSlots();
    } finally {
      setBooking(false);
    }
  };

  if (status === "loading") return <Loading text="Loading specialist profile..." />;
  if (status === "error") {
    return (
      <section className="section container">
        <ErrorState message={error} />
        <div className="text-center"><Link href="/doctors" className="btn btn-outline">Back to specialists</Link></div>
      </section>
    );
  }

  return (
    <section className="section-tight">
      <div className="container">
        <Link href="/doctors" className="btn-link" style={{ marginBottom: 20 }}><ArrowLeft size={15} /> Back to all specialists</Link>

        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card">
            <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
              {doctor.image ? (
                <img src={doctor.image} alt={doctor.name} className="doctor-avatar" style={{ width: 92, height: 92 }} />
              ) : (
                <span className="doctor-avatar doctor-avatar-fallback" style={{ width: 92, height: 92, fontSize: "1.8rem" }}>{initials(doctor.name)}</span>
              )}
              <div>
                <div className="doctor-name-row">
                  <h1 style={{ fontSize: "1.6rem", margin: 0 }}>{doctor.name}</h1>
                  {!doctor.isSample && <BadgeCheck size={22} className="verified-icon" />}
                </div>
                <p className="doctor-specialty" style={{ marginTop: 6 }}><Stethoscope size={15} /> {doctor.specialty}</p>
                <div className="doctor-meta">
                  <span className="tag">{doctor.department}</span>
                  <span className="muted-inline"><MapPin size={14} /> {doctor.location}</span>
                  <span className="badge badge-approved">Verified</span>
                </div>
              </div>
            </div>

            {doctor.isSample && <div style={{ marginTop: 14 }}><span className="sample-flag">Sample demonstration profile</span></div>}

            <div className="doctor-card-stats" style={{ margin: "20px 0", padding: "14px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
              <span><strong>{Number(doctor.ratingAverage || 0).toFixed(1)}</strong> / 5 ({doctor.ratingCount || 0} ratings)</span>
              <span>{doctor.experienceYears || 0} years experience</span>
              <span>License: {doctor.licenseNumber}</span>
            </div>

            <h3>About this specialist</h3>
            <p>{doctor.bio || "No biography provided yet."}</p>

            <ul className="info-list" style={{ marginTop: 18 }}>
              <li><ShieldCheck size={16} /> Credentials and medical license reviewed by CareSync administrators.</li>
              <li><Video size={16} /> In-person and online consultation slots published by the specialist.</li>
              <li><CalendarDays size={16} /> Appointments are confirmed only after backend payment verification.</li>
            </ul>
          </div>

          <div className="card">
            <h2 style={{ fontSize: "1.25rem" }}>Book a consultation</h2>
            <p className="muted-inline"><strong style={{ color: "var(--primary-dark)" }}>{formatPrice(doctor.consultationFee)}</strong> starting consultation fee</p>

            {!user ? (
              <div className="callout callout-warning" style={{ marginTop: 16 }}>
                <p style={{ margin: 0 }}>Sign in as a patient to view real-time slots and book a consultation.</p>
                <Link href={`/sign-in?redirect=/doctors/${doctor.id}`} className="btn btn-primary btn-small" style={{ marginTop: 12 }}>Sign in to book</Link>
              </div>
            ) : user.role !== "user" ? (
              <div className="callout callout-warning" style={{ marginTop: 16 }}>
                Only patient accounts can book consultations. You are signed in as <strong>{label(user.role)}</strong>.
              </div>
            ) : (
              <form onSubmit={handleBooking} style={{ marginTop: 16 }}>
                <div className="form-group">
                  <label htmlFor="slot-date">Consultation date</label>
                  <input
                    id="slot-date"
                    type="date"
                    min={todayString()}
                    max={maxDateString()}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Available slots</label>
                  {slotStatus === "loading" && <Loading text="Checking availability..." />}
                  {slotStatus === "error" && <ErrorState message="Could not load slots for this date." onRetry={loadSlots} />}
                  {slotStatus === "ready" && slots.length === 0 && (
                    <div className="callout">No open slots on this date. Try another day or check back later.</div>
                  )}
                  {slotStatus === "ready" && slots.length > 0 && (
                    <div className="slot-grid">
                      {slots.map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          className={`slot-option ${selectedSlot?.id === slot.id ? "selected" : ""}`}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          <strong><Clock size={13} /> {slot.startTimeLabel}</strong>
                          <small>{slot.mode}</small>
                          <small>{formatPrice(slot.fee)}</small>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="symptoms">Symptoms or reason for visit (optional)</label>
                  <textarea
                    id="symptoms"
                    value={symptoms}
                    onChange={(event) => setSymptoms(event.target.value)}
                    placeholder="Briefly describe your concern for the specialist..."
                    maxLength={2000}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="medical-history">Relevant medical history (optional)</label>
                  <textarea
                    id="medical-history"
                    value={medicalHistory}
                    onChange={(event) => setMedicalHistory(event.target.value)}
                    placeholder="Allergies, ongoing conditions or previous treatments..."
                    maxLength={2000}
                  />
                </div>

                {selectedSlot && (
                  <div className="callout" style={{ marginBottom: 14 }}>
                    Selected: <strong>{date}</strong> at <strong>{selectedSlot.startTimeLabel}</strong> ({selectedSlot.mode}) —
                    <strong> {formatPrice(selectedSlot.fee)}</strong>
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-block" disabled={!selectedSlot || booking}>
                  {booking ? "Reserving slot..." : "Reserve Slot & Continue to Payment"}
                </button>
                <p className="hint" style={{ marginTop: 10 }}>
                  Slots are reserved atomically to prevent double-booking. Your appointment is confirmed after secure payment verification.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
