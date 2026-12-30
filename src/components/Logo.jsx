import Link from "next/link";
import { HeartPulse } from "lucide-react";

export default function Logo({ compact = false }) {
  return (
    <Link href="/" className="brand" aria-label="CareSync home">
      <span className="brand-mark" aria-hidden="true">
        <HeartPulse size={22} strokeWidth={2.3} />
      </span>
      {!compact && (
        <span className="brand-text">
          Care<span>Sync</span>
        </span>
      )}
    </Link>
  );
}
