"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      setError("Please provide your name, email address, and a brief message (at least 10 characters).");
      return;
    }
    setError(null);
    setSent(true);
  };

  if (sent) {
    const mailtoHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
      `PressFile Inquiry from ${name.trim()}`
    )}&body=${encodeURIComponent(`${message.trim()}\n\nReply to: ${email.trim()}`)}`;

    return (
      <div className="rounded-xl border border-emerald-200 bg-[var(--accent-forest-soft)] p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-forest)]" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Message prepared
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Because {SITE_CONFIG.name} runs as a static privacy-first site with no backend database, click below to open your email client with your message pre-filled, or email{" "}
              <span className="font-mono text-xs">{SITE_CONFIG.contactEmail}</span> directly.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={mailtoHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-primary)]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send via Email App</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage("");
                }}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)]"
              >
                Edit message
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
      noValidate
    >
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--ink-secondary)]">
          Your Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--ink-secondary)]">
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="contact-msg" className="block text-xs font-medium text-[var(--ink-secondary)]">
          Message or Tool Request
        </label>
        <textarea
          id="contact-msg"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
      >
        Continue to Send
      </button>
    </form>
  );
}
