import { label } from "@/lib/format";

const TONES = {
  pending: "pending",
  confirmed: "confirmed",
  "in-progress": "progress",
  completed: "completed",
  cancelled: "cancelled",
  paid: "paid",
  unpaid: "unpaid",
  failed: "failed",
  refunded: "refunded",
  available: "completed",
  reserved: "pending",
  booked: "confirmed",
  approved: "completed",
  rejected: "failed",
  present: "completed",
  absent: "failed",
  "not-marked": "pending",
  open: "pending",
  resolved: "completed",
};

export default function StatusBadge({ value }) {
  const key = String(value || "pending").toLowerCase();
  return <span className={`badge badge-${TONES[key] || "neutral"}`}>{label(value)}</span>;
}
