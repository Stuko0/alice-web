import { useState, type FormEvent } from "react";

// Deployed from the contact-worker (Cloudflare Worker + Resend).
const ENDPOINT = "https://contact-api.stuko.dev";

interface Labels {
  name: string;
  email: string;
  topic: string;
  message: string;
  send: string;
  sending: string;
  sent: string;
  topics: { support: string; hello: string; privacy: string; security: string };
  error: string;
}

export default function ContactForm({ labels }: { labels: Labels }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("support");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject: topic, message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("sent");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className="rounded-xl border border-rpm-iris/40 bg-rpm-surface p-4 text-sm text-rpm-text">
        {labels.sent}
      </p>
    );
  }

  const field =
    "mt-1 w-full rounded-lg border border-rpm-highlight-med/50 bg-rpm-base px-3 py-2 text-sm text-rpm-text outline-none focus:border-rpm-iris";

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="text-sm text-rpm-subtle">
        {labels.name}
        <input required value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </label>
      <label className="text-sm text-rpm-subtle">
        {labels.email}
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
        />
      </label>
      <label className="text-sm text-rpm-subtle">
        {labels.topic}
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
          <option value="support">{labels.topics.support}</option>
          <option value="hello">{labels.topics.hello}</option>
          <option value="privacy">{labels.topics.privacy}</option>
          <option value="security">{labels.topics.security}</option>
        </select>
      </label>
      <label className="text-sm text-rpm-subtle">
        {labels.message}
        <textarea
          required
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={field}
        />
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="justify-self-start rounded-full border border-rpm-gold/50 bg-rpm-gold/15 px-6 py-2.5 text-sm font-semibold text-rpm-text transition hover:bg-rpm-gold/25 disabled:opacity-60"
      >
        {status === "sending" ? labels.sending : labels.send}
      </button>
      {status === "error" && (
        <p role="alert" className="text-sm text-rpm-love">
          {labels.error}
        </p>
      )}
    </form>
  );
}
