import Link from "next/link";
import { BadgeCheck, CalendarPlus, MapPin, Star, Stethoscope } from "lucide-react";
import { formatPrice, initials } from "@/lib/format";

export default function DoctorCard({ doctor }) {
  return (
    <article className="doctor-card">
      <div className="doctor-card-top">
        {doctor.image ? (
          <img src={doctor.image} alt={doctor.name} className="doctor-avatar" />
        ) : (
          <span className="doctor-avatar doctor-avatar-fallback">{initials(doctor.name)}</span>
        )}
        <div className="doctor-identity">
          <div className="doctor-name-row">
            <h3>{doctor.name}</h3>
            {!doctor.isSample && <BadgeCheck size={18} className="verified-icon" aria-label="Verified specialist" />}
          </div>
          <p className="doctor-specialty"><Stethoscope size={14} /> {doctor.specialty}</p>
          <div className="doctor-meta">
            <span className="tag">{doctor.department}</span>
            <span className="muted-inline"><MapPin size={13} /> {doctor.location}</span>
          </div>
        </div>
      </div>

      <div className="doctor-card-stats">
        <span><Star size={15} className="star-icon" /> <strong>{Number(doctor.ratingAverage || 0).toFixed(1)}</strong> ({doctor.ratingCount || 0})</span>
        <span>{doctor.experienceYears || 0} yrs experience</span>
      </div>

      {doctor.isSample && <span className="sample-flag">Sample demonstration profile</span>}

      <div className="doctor-card-foot">
        <div>
          <span className="price-label">Consultation fee</span>
          <strong className="price-value">{formatPrice(doctor.consultationFee)}</strong>
        </div>
        <Link href={`/doctors/${doctor.id}`} className="btn btn-primary btn-small">
          <CalendarPlus size={15} /> View &amp; Book
        </Link>
      </div>
    </article>
  );
}
