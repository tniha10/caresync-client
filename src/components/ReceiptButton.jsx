"use client";

import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import { formatDate, formatDateTime, label } from "@/lib/format";

export default function ReceiptButton({ transaction, className = "btn btn-outline btn-small" }) {
  const download = () => {
    const doc = new jsPDF();
    const margin = 18;
    let y = 22;

    doc.setFillColor(13, 148, 136);
    doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("CareSync — Payment Receipt", margin, 20);

    doc.setTextColor(15, 39, 51);
    doc.setFontSize(10);
    y = 44;

    const lines = [
      ["Booking Reference", transaction.bookingReference || "—"],
      ["Transaction ID", transaction.transactionId || "—"],
      ["Gateway", label(transaction.gateway)],
      ["Payment Status", label(transaction.status)],
      ["Patient", transaction.patientName || "—"],
      ["Doctor", transaction.doctorName || "—"],
      ["Doctor Registration / License No.", transaction.doctorLicenseNumber || "—"],
      ["Clinic", transaction.clinicName || "—"],
      ["Consultation Date", formatDate(transaction.appointmentDate)],
      ["Consultation Time", transaction.appointmentTime || "—"],
      ["Consultation Mode", transaction.mode || "—"],
      ["Consultation Fee", `${transaction.amount} ${String(transaction.currency || "usd").toUpperCase()}`],
      ["Payment Confirmation", transaction.verifiedAt ? formatDateTime(transaction.verifiedAt) : "Pending backend verification"],
      ["Fee Breakdown", `Consultation fee: ${transaction.amount} ${String(transaction.currency || "usd").toUpperCase()} | Platform service fee: 0`],
    ];

    for (const [key, value] of lines) {
      doc.setFont("helvetica", "bold");
      doc.text(`${key}:`, margin, y);
      doc.setFont("helvetica", "normal");
      doc.text(String(value).slice(0, 95), margin + 72, y);
      y += 9;
    }

    y += 6;
    doc.setFontSize(8);
    doc.setTextColor(90, 110, 120);
    doc.text("This receipt confirms a payment recorded by the CareSync backend. It is not a medical invoice for insurance claims.", margin, y);

    const safeRef = String(transaction.bookingReference || "caresync").replace(/[^a-zA-Z0-9-_]/g, "");
    doc.save(`CareSync-Receipt-${safeRef}.pdf`);
  };

  return (
    <button type="button" className={className} onClick={download}>
      <Download size={14} /> Receipt
    </button>
  );
}
