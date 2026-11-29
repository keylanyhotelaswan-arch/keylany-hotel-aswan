"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Lock } from "lucide-react";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";

export function AdminLoginForm({ initialLang = "en" }: { initialLang?: AdminLang }) {
  const router = useRouter();
  const [lang, setLang] = useState<AdminLang>(initialLang);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = ADMIN_I18N[lang];

  async function toggleLang() {
    const next: AdminLang = lang === "ar" ? "en" : "ar";
    setLang(next);
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    }).catch(() => {});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || t.login.failed);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.login.failed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      dir={t.dir}
      className="min-h-screen flex items-center justify-center bg-navy-950 px-4 py-12"
    >
      <div className="w-full max-w-md rounded-2xl border border-gold-500/30 bg-white p-8 shadow-2xl space-y-6">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleLang}
            data-testid="admin-login-lang-toggle"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-sand-50 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-sand-100"
          >
            <Globe className="h-3.5 w-3.5 text-gold-600" />
            {t.switchToLabel}
          </button>
        </div>

        <div className="text-center space-y-2">
          <img
            src="/images/logo.png"
            alt="KEYLANY HOTEL ASWAN Logo"
            className="mx-auto h-14 w-auto rounded-xl object-contain"
          />
          <div className="font-serif text-sm font-bold tracking-wider text-terracotta-500">
            KEYLANY HOTEL ASWAN
          </div>
          <h1 className="font-serif text-2xl font-semibold text-navy-900 pt-1">
            {t.login.title}
          </h1>
          <p className="text-xs text-slate-500">{t.login.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              {t.login.email}
            </label>
            <input
              type="text"
              required
              dir="auto"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ابوسندس"
              className="input-hotel"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy-900">
              {t.login.password}
            </label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-hotel"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full !py-3"
          >
            <Lock className="h-4 w-4" />
            {loading ? t.login.signingIn : t.login.submit}
          </button>
        </form>
      </div>
    </div>
  );
}
