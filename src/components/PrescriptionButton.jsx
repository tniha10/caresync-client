"use client";

import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import { formatDate, formatDateTime, label } from "@/lib/format";

export default function PrescriptionButton({ appointment, patientName, className = "btn btn-outline btn-small" }) {
  const download = () => {
    const doc = new jsPDF();
    const margin = 18;
    let y = 22;

    doc.setFillColor(13, 148, 136);
    doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(19);
    doc.text("CareSync — Consultation Notes", margin, 20);

    doc.setTextColor(15, 39, 51);
    doc.setFontSize(10);
    y = 44;

    const lines = [
      ["Booking Reference", appointment.bookingReference || "—"],
      ["Consultation Date", `${formatDate(appointment.date)} ${appointment.startTimeLabel || ""}`],
      ["Specialist", appointment.doctorName || "—"],
      ["Department", appointment.doctorDepartment || "—"],
      ["Clinic", appointment.clinicName || "—"],
      ["Patient", patientName || "—"],
      ["Consultation Mode", label(appointment.mode)],
      ["Appointment Status", label(appointment.status)],
      ["Attendance", label(appointment.attendance)],
      ["Symptoms / Reason", appointment.symptoms || "—"],
      ["Prescription / Advice", appointment.prescription || "No prescription recorded."],
      ["External Notes Link", appointment.consultationNotesUrl || "—"],
      ["Generated", formatDateTime(new Date())],
    ];

    for (const [key, value] of lines) {
      doc.setFont("helvetica", "bold");
      doc.text(`${key}:`, margin, y);
      doc.setFont("helvetica", "normal");
      const text = String(value);
      const wrapped = doc.splitTextToSize(text, 122);
      doc.text(wrapped.slice(0, 6), margin + 70, y);
      y += Math.max(9, wrapped.slice(0, 6).length * 5.5);
    }

    y += 4;
    doc.setFontSize(8);
    doc.setTextColor(90, 110, 120);
    doc.text("Issued through CareSync. Not a legal medical certificate or emergency guidance.", margin, y);

    const safeRef = String(appointment.bookingReference || appointment.id || "consultation").replace(/[^a-zA-Z0-9-_]/g, "");
    doc.save(`CareSync-Consultation-${safeRef}.pdf`);
  };

  return (
    <button type="button" className={className} onClick={download}>
      <Download size={14} /> Consultation Notes
    </button>
  );
}
