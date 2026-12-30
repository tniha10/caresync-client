"use client";

import Link from "next/link";
import { Github, HeartPulse, Linkedin, Mail, PhoneCall } from "lucide-react";
import Logo from "./Logo";
import { useSession } from "@/lib/auth-client";
import { EMERGENCY_HELPLINE, SUPPORT_HOTLINE } from "@/lib/constants";

function XLogo({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
            <a href="https://linkedin.com" target="_blank" rel="noreferrer noopener" aria-label="CareSync on LinkedIn"><Linkedin size={17} /></a>
            <a href="https://github.com" target="_blank" rel="noreferrer noopener" aria-label="CareSync on GitHub"><Github size={17} /></a>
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
