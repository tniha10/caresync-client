"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Bot, Send, Sparkles, UserRound } from "lucide-react";
import { optionalRequest, publicRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useToast } from "@/components/ToastProvider";
import Loading from "@/components/Loading";

const INITIAL_MESSAGE = {
  role: "assistant",
  text: "Hello, I'm the CareSync AI Health Assistant. Describe your symptoms or health question and I can suggest a relevant department and verified specialists. I provide general initial guidance only — I cannot diagnose conditions or prescribe medication.",
  disclaimer: "AI guidance is not a medical diagnosis and does not replace professional medical advice.",
};

const QUICK_PROMPTS = [
  "I have an itchy skin rash and acne",
  "I've been having headaches and dizziness",
  "My child has a fever and cough",
  "I want advice on blood pressure checks",
];

export default function AiAssistantPage() {
  const toast = useToast();
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [configured, setConfigured] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    publicRequest("/api/ai/status")
      .then((result) => setConfigured(Boolean(result.configured)))
      .catch(() => setConfigured(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);

    try {
      const result = await optionalRequest("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: result.reply,
          disclaimer: result.disclaimer,
          emergencyNotice: result.emergencyNotice,
        },
      ]);
      setRecommendations(result.recommendedDoctors || []);
      setDepartments(result.suggestedDepartments || []);
    } catch (error) {
      toast.error(error.message);
      setMessages((current) => [
        ...current,
        { role: "assistant", text: error.message, disclaimer: INITIAL_MESSAGE.disclaimer },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Sparkles size={15} /> AI Health Assistant</span>
          <h1>Initial guidance, before you book</h1>
          <p>Describe what you&apos;re experiencing to get general guidance, relevant department suggestions and verified CareSync specialists. Not a medical diagnosis.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          {configured === false && (
            <div className="callout callout-warning" style={{ marginBottom: 20 }}>
              <strong>AI provider not configured:</strong> set <code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code> on the CareSync server to enable live responses. The chat interface will clearly report this until configured.
            </div>
          )}

          <div className="chat-layout">
            <div className="card chat-panel">
              <div className="panel-head" style={{ marginBottom: 4 }}>
                <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><Bot size={19} style={{ color: "var(--primary)" }} /> CareSync Assistant</h3>
                <span className="badge badge-pending">General guidance only</span>
              </div>

              <div className="chat-messages">
                {messages.map((message, index) => (
                  <div key={index} className={`chat-bubble ${message.role}`}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, fontWeight: 700, fontSize: "0.78rem" }}>
                      {message.role === "user" ? <UserRound size={14} /> : <Bot size={14} />}
                      {message.role === "user" ? "You" : "CareSync AI"}
                    </div>
                    <div>{message.text}</div>
                    {message.emergencyNotice && (
                      <div className="chat-disclaimer"><AlertTriangle size={14} style={{ verticalAlign: "middle" }} /> {message.emergencyNotice}</div>
                    )}
                    {message.disclaimer && <div className="chat-disclaimer">{message.disclaimer}</div>}
                  </div>
                ))}
                {sending && <Loading text="Thinking..." />}
                <div ref={endRef} />
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {QUICK_PROMPTS.map((prompt) => (
                  <button key={prompt} type="button" className="tag" style={{ cursor: "pointer", border: "1px solid var(--border)" }} onClick={() => sendMessage(prompt)} disabled={sending}>
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                className="chat-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage(input);
                }}
              >
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Describe your symptoms or question (do not include sensitive personal details)..."
                  maxLength={1500}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
                  <Send size={16} /> Send
                </button>
              </form>
            </div>

            <aside style={{ display: "grid", gap: 18 }}>
              <div className="card">
                <h3>Suggested departments</h3>
                {departments.length === 0 ? (
                  <p className="muted" style={{ fontSize: "0.85rem" }}>Relevant departments will appear after your first question.</p>
                ) : (
                  <div className="chat-recommendations">
                    {departments.map((department) => (
                      <Link key={department} href={`/doctors?department=${encodeURIComponent(department)}`} className="chat-rec-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong>{department}</strong> <ArrowUpRight size={15} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h3>Verified specialists</h3>
                {recommendations.length === 0 ? (
                  <p className="muted" style={{ fontSize: "0.85rem" }}>Recommended CareSync doctors will appear here.</p>
                ) : (
                  <div className="chat-recommendations">
                    {recommendations.map((doctor) => (
                      <Link key={doctor.id} href={`/doctors/${doctor.id}`} className="chat-rec-card">
                        <strong>{doctor.name}</strong>
                        <div className="muted-inline" style={{ marginTop: 4 }}>{doctor.department} · {doctor.location}</div>
                        <div className="muted-inline" style={{ marginTop: 4 }}>{formatPrice(doctor.consultationFee)} · ★ {Number(doctor.ratingAverage || 0).toFixed(1)}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="callout callout-warning" style={{ fontSize: "0.82rem" }}>
                <AlertTriangle size={16} style={{ verticalAlign: "middle" }} />
                This assistant does not diagnose or prescribe. For emergencies, call your local emergency number immediately.
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
