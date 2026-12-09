"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  PaperPlaneTilt,
  WarningCircle,
} from "@phosphor-icons/react";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const submitLabel = config?.buttons?.contactSubmitLabel ?? "Send message";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState(false);

  const validateClient = (): boolean => {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) {
      errors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 12) {
      errors.message = "Please include a brief note (at least 12 characters).";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback("");
    if (!validateClient()) return;

    setStatus("submitting");
    try {
      let attr: {
        utmSource?: string | null;
        utmCampaign?: string | null;
        fbclid?: string | null;
      } = {};
      let sessionId = "contact";
      try {
        const rawAttr = sessionStorage.getItem("zyad_analytics_attribution");
        if (rawAttr) attr = JSON.parse(rawAttr);
        sessionId = sessionStorage.getItem("zyad_analytics_session") || "contact";
      } catch {
        // Ignore storage errors
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          company,
          platform: attr.fbclid ? "Meta / Facebook" : attr.utmSource || null,
          utmCampaign: attr.utmCampaign || null,
          fbclid: attr.fbclid || null,
        }),
      });

      const resData = await res.json();

      if (!res.ok || !resData.ok) {
        if (resData.fieldErrors) {
          setFieldErrors(resData.fieldErrors);
        }
        setStatus("error");
        setFeedback(
          resData.error || "Unable to send your message right now. Please try again."
        );
        return;
      }

      // Record conversion event for Meta Ads & Visitor Analytics
      fetch("/api/analytics/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: "conversion",
          sessionId,
          path: window.location.pathname,
          ...attr,
          elementTag: "form",
          elementText: "Contact Form Submit",
        }),
      }).catch(() => {});

      setStatus("success");
      setFeedback(resData.message || "Thank you—your message has been received.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setFieldErrors({});
    } catch {
      setStatus("error");
      setFeedback("Network error while sending your message. Please try again.");
    }
  };

  const handleCopyEmail = async () => {
    if (!data.email) return;
    try {
      await navigator.clipboard.writeText(data.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; mailto link remains available
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-b border-[rgba(244,241,234,0.08)] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        {/* Left: Invitation & Direct Channels */}
        <div className="lg:col-span-5">
          <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
            CONTACT
          </p>
          <h2
            id="contact-heading"
            className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#F4F1EA] sm:text-4xl"
          >
            Let&apos;s build something reliable together.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#B2AEA5]">
            Whether you&apos;re hiring for a full-stack engineering role or
            scoping a new product, feel free to share what you&apos;re working on.
          </p>

          {data.availability.isAvailable && (
            <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[rgba(244,241,234,0.12)] bg-[#111114] px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#60A5FA]" aria-hidden="true" />
              <span className="font-mono text-xs text-[#F4F1EA]">
                {data.availability.label}
              </span>
            </div>
          )}

          {/* Direct Email (shown when configured in portfolioData.email) */}
          {data.email && (
            <div className="mt-8 rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-4">
              <p className="font-mono text-[11px] tracking-[0.12em] text-[#7E7A72]">
                DIRECT EMAIL
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${data.email}`}
                  className="text-sm font-medium text-[#F4F1EA] underline-offset-4 hover:text-[#60A5FA] hover:underline"
                >
                  {data.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-2.5 py-1 font-mono text-xs text-[#B2AEA5] transition-colors hover:border-[#3B82F6] hover:text-[#F4F1EA]"
                >
                  {copied ? (
                    <>
                      <Check size={13} className="text-[#60A5FA]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Verified Social Links */}
          <div className="mt-8 space-y-3">
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#7E7A72]">
              PROFILES
            </p>
            <ul className="space-y-2">
              {data.socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#111114] px-4 py-3 text-sm transition-colors hover:border-[#3B82F6]"
                  >
                    <div>
                      <span className="font-medium text-[#F4F1EA]">
                        {social.label}
                      </span>
                      <span className="ml-2.5 font-mono text-xs text-[#7E7A72]">
                        {social.handle}
                      </span>
                    </div>
                    <ArrowUpRight
                      size={16}
                      className="text-[#7E7A72] transition-colors group-hover:text-[#60A5FA]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Accessible Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-6 sm:p-8"
          >
            {/* Honeypot field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
                >
                  NAME <span className="text-[#60A5FA]">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  placeholder="Your name"
                  className="mt-2 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7A72] focus:border-[#3B82F6] focus:outline-none"
                />
                {fieldErrors.name && (
                  <p id="name-error" role="alert" className="mt-1.5 text-xs text-red-400">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
                >
                  EMAIL <span className="text-[#60A5FA]">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "email-error" : undefined}
                  placeholder="you@example.com"
                  className="mt-2 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7A72] focus:border-[#3B82F6] focus:outline-none"
                />
                {fieldErrors.email && (
                  <p id="email-error" role="alert" className="mt-1.5 text-xs text-red-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-subject"
                className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
              >
                SUBJECT
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Project inquiry, role, or collaboration"
                className="mt-2 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7A72] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
              >
                MESSAGE <span className="text-[#60A5FA]">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message) {
                    setFieldErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? "message-error" : undefined}
                placeholder="Tell me about your product, timeline, or engineering team..."
                className="mt-2 w-full resize-y rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7A72] focus:border-[#3B82F6] focus:outline-none"
              />
              {fieldErrors.message && (
                <p id="message-error" role="alert" className="mt-1.5 text-xs text-red-400">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {/* Status Banners */}
            {status === "success" && (
              <div
                role="status"
                aria-live="polite"
                className="mt-5 flex items-center gap-2.5 rounded-[6px] border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-4 py-3 text-sm text-[#F4F1EA]"
              >
                <Check size={16} weight="bold" className="shrink-0 text-[#60A5FA]" />
                <span>{feedback}</span>
              </div>
            )}

            {status === "error" && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-5 flex items-center gap-2.5 rounded-[6px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                <WarningCircle size={16} className="shrink-0 text-red-400" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end">
              <MagneticButton
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#3B82F6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {status === "submitting" ? "Sending..." : submitLabel}
                </span>
                <PaperPlaneTilt size={16} weight="bold" />
              </MagneticButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
