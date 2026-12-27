"use client";

import { useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const validateClient = () => {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) errors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Please enter a valid email.";
    if (message.trim().length < 12) errors.message = "Please include a brief message.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");
    if (!validateClient()) return;
    setStatus("submitting");
    setFeedback("Sending your message…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, company }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setStatus("error");
        setFeedback(result.error || "Unable to send your message right now.");
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }
      setStatus("success");
      setFeedback(result.message || "Your message has been received.");
      setName(""); setEmail(""); setSubject(""); setMessage(""); setFieldErrors({});
    } catch {
      setStatus("error");
      setFeedback("Network error while sending your message.");
    }
  };

  const inputClass = "mt-2 w-full rounded-[6px] border border-[#0B0C0D]/20 bg-[#FAFAF7] px-4 py-3.5 text-base text-[#0B0C0D] placeholder:text-[#0B0C0D]/45 transition-[border-color,box-shadow] focus:border-[#9F3518] focus:outline-none focus:ring-2 focus:ring-[#9F3518]/25 focus-visible:border-[#9F3518] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F3518]/25";
  const githubUrl = data.socials[0]?.href ?? "https://github.com/zyadnasr";

  return (
    <section id="contact" aria-labelledby="contact-heading" className="border-b border-[#0B0C0D]/15 bg-[#F3F3EF] py-16 sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#B8431F]">Contact</p>
          <h2 id="contact-heading" className="mt-3 max-w-md text-3xl leading-tight tracking-[-0.035em] text-[#0B0C0D] sm:text-5xl">Have a project or role in mind?</h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#0B0C0D]/70">Send a short note and I’ll get back to you.</p>
          <div className="mt-8 flex flex-col items-start gap-3 text-sm">
            {data.email && <a href={`mailto:${data.email}`} className="text-[#B8431F] underline decoration-[#B8431F]/40 underline-offset-4 hover:text-[#0B0C0D]">{data.email}</a>}
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[#0B0C0D] underline decoration-[#0B0C0D]/35 underline-offset-4 hover:text-[#B8431F]">GitHub <ArrowUpRight size={14} /></a>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="lg:col-span-7">
          <div className="hidden" aria-hidden="true"><label htmlFor="contact-company">Company</label><input id="contact-company" value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" /></div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="text-sm text-[#0B0C0D]">Name <span className="text-[#B8431F]">*</span></label>
              <input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="Your name" className={inputClass} aria-invalid={Boolean(fieldErrors.name)} />
              {fieldErrors.name && <p className="mt-2 text-xs text-[#B8431F]">{fieldErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className="text-sm text-[#0B0C0D]">Email <span className="text-[#B8431F]">*</span></label>
              <input id="contact-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" className={inputClass} aria-invalid={Boolean(fieldErrors.email)} />
              {fieldErrors.email && <p className="mt-2 text-xs text-[#B8431F]">{fieldErrors.email}</p>}
            </div>
          </div>
          <div className="mt-6"><label htmlFor="contact-subject" className="text-sm text-[#0B0C0D]">Subject</label><input id="contact-subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Project, role, or collaboration" className={inputClass} /></div>
          <div className="mt-6"><label htmlFor="contact-message" className="text-sm text-[#0B0C0D]">Message <span className="text-[#B8431F]">*</span></label><textarea id="contact-message" rows={5} value={message} onChange={(event) => setMessage(event.target.value)} required placeholder="Tell me what you’re working on..." className={`${inputClass} resize-y`} aria-invalid={Boolean(fieldErrors.message)} />{fieldErrors.message && <p className="mt-2 text-xs text-[#B8431F]">{fieldErrors.message}</p>}</div>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button type="submit" disabled={status === "submitting"} aria-busy={status === "submitting"} className="inline-flex items-center bg-[#9F3518] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#7F2A13] focus:border-[#9F3518] focus:outline-none focus:ring-2 focus:ring-[#9F3518]/25 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70">
              {status === "submitting" ? "Sending…" : status === "success" ? "Message sent" : "Send message"}
            </button>
            {feedback && <p role={status === "error" ? "alert" : "status"} aria-live="polite" className={`text-sm ${status === "error" ? "text-red-700" : status === "success" ? "text-emerald-700" : "text-[#0B0C0D]/70"}`}>{feedback}</p>}
          </div>
        </form>
      </div>
    </section>
  );
}
