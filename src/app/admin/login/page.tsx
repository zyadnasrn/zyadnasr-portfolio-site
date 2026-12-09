"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LockKey, ShieldCheck, WarningCircle } from "@phosphor-icons/react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("zyad");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, pin }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] bg-architectural-grid px-5 py-12 text-[#F4F1EA]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1.5 font-mono text-xs text-[#B2AEA5] transition-colors hover:text-[#60A5FA]"
        >
          <ArrowLeft size={14} />
          <span>Back to portfolio</span>
        </Link>

        <div className="rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-7 shadow-2xl sm:p-8">
          <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-5">
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#60A5FA]">
                ADMINISTRATION
              </p>
              <h1 className="mt-1 text-xl font-semibold text-[#F4F1EA]">
                Control Plane Sign In
              </h1>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[rgba(244,241,234,0.12)] bg-[#09090B]">
              <LockKey size={18} className="text-[#60A5FA]" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
              >
                USERNAME
              </label>
              <input
                id="admin-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-2 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
              >
                PASSWORD
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-2 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7A72] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pin"
                className="block font-mono text-xs tracking-[0.08em] text-[#B2AEA5]"
              >
                SECURITY PIN <span className="text-[#7E7A72]">(if enabled)</span>
              </label>
              <input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Optional 2nd-factor PIN"
                className="mt-2 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7E7A72] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[6px] border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                <WarningCircle size={15} className="shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#3B82F6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60"
            >
              <ShieldCheck size={16} weight="bold" />
              <span>{loading ? "Verifying..." : "Sign in to Dashboard"}</span>
            </button>
          </form>

          <p className="mt-5 border-t border-[rgba(244,241,234,0.08)] pt-4 font-mono text-[11px] leading-relaxed text-[#7E7A72]">
            Protected by HttpOnly HMAC-SHA256 sessions, SameSite=Strict cookies,
            and IP rate limiting (5 attempts / 15 min).
          </p>
        </div>
      </div>
    </div>
  );
}
