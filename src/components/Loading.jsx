import { Loader2 } from "lucide-react";

export default function Loading({ text = "Loading CareSync..." }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Loader2 size={26} className="spin" />
      <span>{text}</span>
    </div>
  );
}
