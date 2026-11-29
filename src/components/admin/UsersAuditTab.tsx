"use client";

import React, { useEffect, useState } from "react";
import { Badge } from "@/components/ui/primitives";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import {
  ALL_USER_ROLES,
  type AuditLogEntry,
  type StaffUser,
  type UserRole,
} from "@/types/hotel";

export function UsersAuditTab({
  canManageUsers,
  canViewAudit,
  lang = "en",
}: {
  canManageUsers: boolean;
  canViewAudit: boolean;
  lang?: AdminLang;
}) {
  const t = ADMIN_I18N[lang].usersAudit;
  const roleLabels = ADMIN_I18N[lang].roles;
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("reception_staff");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function loadAll() {
    if (canManageUsers) {
      const uRes = await fetch("/api/admin/users");
      const uJson = await uRes.json();
      if (uJson.ok) setUsers(uJson.data.users);
    }
    if (canViewAudit) {
      const aRes = await fetch("/api/admin/overview?logs=true");
      const aJson = await aRes.json();
      if (aJson.ok) setLogs(aJson.data.logs);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, fullName, password, role }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Cannot create user");
      return;
    }
    setEmail("");
    setFullName("");
    setPassword("");
    setMsg("Staff account created.");
    await loadAll();
  }

  async function toggleUserActive(u: StaffUser) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    await loadAll();
  }

  return (
    <div className="space-y-8">
      {canManageUsers && (
        <section className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateUser}
            className="card-hotel p-6 space-y-4 lg:col-span-5"
          >
            <h2 className="font-serif text-xl font-semibold text-navy-900">
              {t.addStaffTitle}
            </h2>
            {err && (
              <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
                {err}
              </div>
            )}
            {msg && (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                {msg}
              </div>
            )}
            <input
              type="text"
              required
              placeholder={t.fullNamePh}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-hotel"
            />
            <input
              type="email"
              required
              dir="ltr"
              placeholder="staff@keylanyhotel.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-hotel"
            />
            <input
              type="password"
              required
              minLength={8}
              dir="ltr"
              placeholder="Strong password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-hotel"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="input-hotel"
            >
              {ALL_USER_ROLES.map((rKey) => (
                <option key={rKey} value={rKey}>
                  {roleLabels[rKey]}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary w-full">
              {t.createUserBtn}
            </button>
          </form>

          <div className="card-hotel p-6 space-y-3 lg:col-span-7">
            <h2 className="font-serif text-xl font-semibold text-navy-900">
              {t.staffRbacTitle}
            </h2>
            <div className="divide-y divide-sand-200">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="py-3 text-sm space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-navy-900">
                        {u.fullName}{" "}
                        <Badge variant="gold">{roleLabels[u.role] || u.role}</Badge>
                      </div>
                      <div className="text-xs text-slate-500">
                        {u.email}
                        {u.lastLoginAt
                          ? ` · ${lang === "ar" ? "آخر دخول:" : "Last login:"} ${u.lastLoginAt}`
                          : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={async (e) => {
                          await fetch("/api/admin/users", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: u.id, role: e.target.value }),
                          });
                          await loadAll();
                        }}
                        className="input-hotel !w-auto !py-1 !text-xs"
                      >
                        {ALL_USER_ROLES.map((rKey) => (
                          <option key={rKey} value={rKey}>
                            {roleLabels[rKey]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u)}
                        className="btn-outline !py-1 !px-3 !text-xs"
                      >
                        {u.isActive ? t.activeDisable : t.disabledEnable}
                      </button>
                    </div>
                  </div>
                  {u.role !== "super_admin" && (
                    <details className="rounded-lg bg-sand-50 px-3 py-1.5 text-xs">
                      <summary className="cursor-pointer font-semibold text-navy-800">
                        {lang === "ar" ? "صلاحيات إضافية مخصصة" : "Extra Granular Permissions"}
                      </summary>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ALL_PERMISSIONS.map((perm) => {
                          const checked = u.customPermissions?.includes(perm) ?? false;
                          return (
                            <label key={perm} className="inline-flex items-center gap-1 rounded border border-sand-200 bg-white px-2 py-0.5 text-[11px]">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={async (e) => {
                                  const prev = u.customPermissions ?? [];
                                  const next = e.target.checked
                                    ? Array.from(new Set([...prev, perm]))
                                    : prev.filter((p) => p !== perm);
                                  await fetch("/api/admin/users", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id: u.id, customPermissions: next }),
                                  });
                                  await loadAll();
                                }}
                              />
                              {perm}
                            </label>
                          );
                        })}
                      </div>
                    </details>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {canViewAudit && (
        <section className="card-hotel p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-navy-900">
            {t.auditTitle}
          </h2>
          <div className="max-h-96 overflow-y-auto divide-y divide-sand-100 text-xs">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono font-bold text-navy-900">
                    {log.action}
                  </span>{" "}
                  <span className="text-slate-600">
                    on {log.entityType} ({log.entityId || "—"})
                  </span>
                  <div className="text-slate-500">
                    {t.actorLabel} {log.actorEmail || "system"} ({log.actorRole || "—"})
                  </div>
                </div>
                <span className="text-slate-400 shrink-0">{log.createdAt}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
