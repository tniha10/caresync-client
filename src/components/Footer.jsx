"use client";

import Link from "next/link";
import { HeartPulse, Mail, PhoneCall } from "lucide-react";
import Logo from "./Logo";
import { useSession } from "@/lib/auth-client";
import { EMERGENCY_HELPLINE, SUPPORT_HOTLINE } from "@/lib/constants";

// Brand marks are inlined because Lucide v1 dropped brand icons.
function XLogo({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInLogo({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05A4.2 4.2 0 0 1 17.6 8.7c4 0 4.9 2.6 4.9 6V21h-4v-5.4c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21h-4V9Z" />
    </svg>
  );
}

function GitHubLogo({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.72-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export default function Footer() {
  const { data: session } = useSession();
  const user = session?.user;
  const year = new Date().getFullYear();
  const dashboard = user?.role === "admin" ? "/dashboard/admin" : user?.role === "operator" ? "/dashboard/operator" : "/dashboard/patient";

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>
            CareSync connects patients with verified specialists, clinics and diagnostic centers for
            informed, accessible consultation booking.
          </p>
          <div className="social-links" aria-label="Social media">
            <a href="https://x.com" target="_blank" rel="noreferrer noopener" aria-label="CareSync on X"><XLogo /></a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer noopener" aria-label="CareSync on LinkedIn"><LinkedInLogo /></a>
            <a href="https://github.com" target="_blank" rel="noreferrer noopener" aria-label="CareSync on GitHub"><GitHubLogo /></a>
          </div>
        </div>

        <div>
          <h3>Quick Navigation</h3>
          <ul className="footer-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/doctors">Find Specialists</Link></li>
            <li><Link href="/departments">Clinics &amp; Departments</Link></li>
            <li><Link href="/how-it-works">How It Works</Link></li>
            <li><Link href="/ai-assistant">AI Health Assistant</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            {user && <li><Link href={dashboard}>Dashboard</Link></li>}
          </ul>
        </div>

        <div>
          <h3>Support</h3>
          <ul className="footer-links">
            <li><a href={`mailto:support@caresync.example`}><Mail size={14} /> support@caresync.example</a></li>
            <li><PhoneCall size={14} /> {SUPPORT_HOTLINE}</li>
            <li><HeartPulse size={14} /> Emergency: {EMERGENCY_HELPLINE}</li>
          </ul>
          <p className="footer-note">Support hotline and email are sample contact details for local setup.</p>
        </div>
      </div>

      <div className="container footer-disclaimer">
        <strong>Healthcare disclaimer:</strong> CareSync is a booking and care-coordination platform.
        AI guidance is not a medical diagnosis and does not replace professional medical advice.
        In an emergency, contact your local emergency services immediately.
      </div>

      <div className="container footer-bottom">
        <span>&copy; {year} CareSync. All rights reserved.</span>
        <span>Built for verified specialist care.</span>
      </div>
    </footer>
  );
}
