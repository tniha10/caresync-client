"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";

export default function BlockedPage() {
  const router = useRouter();
  const toast = useToast();

  async function signOut() {
    await authClient.signOut();
    toast.success("You have signed out.");
    router.replace("/");
  }

  return (
    <section className="section">
      <div className="container">
        <div className="error-state narrow-card" style={{ margin: "0 auto" }}>
          <ShieldAlert size={42} />
          <h1>Account access suspended</h1>
          <p>
            Your CareSync account has been blocked by a platform administrator. Booking, slot management
            and dashboard access are unavailable while this restriction is in place.
          </p>
          <p className="muted">
            If you believe this is a mistake, contact CareSync support through the Contact page.
          </p>
          <div className="button-row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn btn-primary" onClick={signOut}>Sign out</button>
            <Link href="/contact" className="btn btn-outline">Contact support</Link>
            <Link href="/" className="btn btn-ghost">Back to home</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
