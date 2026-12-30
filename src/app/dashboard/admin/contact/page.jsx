"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import Loading from "@/components/Loading";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { formatDateTime, label } from "@/lib/format";

export default function AdminContactPage() {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setState("loading");
    apiRequest("/api/admin/contact")
      .then((result) => {
        setTickets(result.tickets || []);
        setState("ready");
      })
      .catch((err) => {
        setError(err.message);
        setState("error");
      });
  }, []);

  useEffect(load, [load]);

  async function toggleStatus(ticket) {
    const next = ticket.status === "open" ? "resolved" : "open";
    try {
      await apiRequest(`/api/admin/contact/${ticket.id}/resolve`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast.success(`Ticket marked ${next}.`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <DashboardLayout role="admin" title="Support Tickets" subtitle="Messages submitted through the public contact form.">
      {state === "loading" && <Loading text="Loading support tickets..." />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && (
        <div className="panel">
          <div className="panel-head">
            <h2>Tickets ({tickets.length})</h2>
            <button type="button" className="btn btn-outline btn-small" onClick={load}>Refresh</button>
          </div>
          {tickets.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No support tickets" description="Contact form submissions will appear here." />
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {tickets.map((ticket) => (
                <div key={ticket.id} className="card" style={{ boxShadow: "none" }}>
                  <div className="panel-head" style={{ marginBottom: 8 }}>
                    <div>
                      <h3>{ticket.subject || label(ticket.category || "General inquiry")}</h3>
                      <p className="muted" style={{ margin: 0 }}>
                        {ticket.name} · {ticket.email} · {formatDateTime(ticket.createdAt)}
                      </p>
                    </div>
                    <div className="button-row">
                      <StatusBadge value={ticket.status} />
                      <button type="button" className="btn btn-outline btn-small" onClick={() => toggleStatus(ticket)}>
                        {ticket.status === "open" ? "Mark Resolved" : "Reopen"}
                      </button>
                    </div>
                  </div>
                  <p style={{ margin: 0 }}>{ticket.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
