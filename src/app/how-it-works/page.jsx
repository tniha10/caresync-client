import Link from "next/link";
import { CalendarCheck, CreditCard, Search, ShieldCheck, Video } from "lucide-react";
import { HOW_IT_WORKS } from "@/lib/constants";

const ICONS = [Search, CalendarCheck, CreditCard, Video];

export default function HowItWorksPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">How It Works</span>
          <h1>From search to consultation, without the guesswork</h1>
          <p>CareSync keeps doctor verification, slot reservation, payment confirmation and consultation records connected in one flow.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="grid-4">
            {HOW_IT_WORKS.map((step, index) => {
              const Icon = ICONS[index];
              return (
                <div key={step.step} className="step-card">
                  <span className="step-number">{step.step}</span>
                  <span className="department-icon" style={{ marginBottom: 12 }}><Icon size={20} /></span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              );
            })}
          </div>

          <div className="grid-2" style={{ marginTop: 36 }}>
            <div className="card">
              <span className="eyebrow"><ShieldCheck size={15} /> Payment integrity</span>
              <h3>Confirmation only after backend verification</h3>
              <p>
                Redirecting back to a success page never confirms a booking by itself. The CareSync backend
                verifies the transaction with the payment gateway (Stripe webhook or SSLCommerz validation)
                before marking a transaction paid and confirming the appointment.
              </p>
            </div>
            <div className="card">
              <span className="eyebrow"><CalendarCheck size={15} /> Schedule integrity</span>
              <h3>No double-booked consultation slots</h3>
              <p>
                Slots are reserved atomically and protected by database-level unique constraints. Overlapping
                slots are rejected, and cancelling a pending appointment releases the slot for other patients.
              </p>
            </div>
          </div>

          <div className="text-center" style={{ marginTop: 32 }}>
            <Link href="/doctors" className="btn btn-primary">Find a specialist now</Link>
          </div>
        </div>
      </section>
    </>
  );
}
