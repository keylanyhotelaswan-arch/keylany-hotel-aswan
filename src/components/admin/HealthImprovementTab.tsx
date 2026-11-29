"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import type {
  HealthScanReport,
  ImprovementStatus,
  ImprovementTask,
  IssueSeverity,
} from "@/types/hotel";

const SEVERITY_VARIANT: Record<
  IssueSeverity,
  "danger" | "warning" | "gold" | "sand"
> = {
  critical: "danger",
  high: "warning",
  medium: "gold",
  low: "sand",
};

const TASK_VARIANT: Record<
  ImprovementStatus,
  "warning" | "gold" | "navy" | "success" | "danger"
> = {
  pending_approval: "warning",
  approved: "gold",
  implemented: "navy",
  verified: "success",
  rejected: "danger",
};

export function HealthImprovementTab({
  initialReport,
  initialTasks,
  canApprove,
  canBackup,
  lang = "en",
}: {
  initialReport: HealthScanReport | null;
  initialTasks: ImprovementTask[];
  canApprove: boolean;
  canBackup: boolean;
  lang?: AdminLang;
}) {
  const t = ADMIN_I18N[lang].health;
  const [report, setReport] = useState<HealthScanReport | null>(initialReport);
  const [tasks, setTasks] = useState<ImprovementTask[]>(initialTasks);
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function handleRunScan() {
    setScanning(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/health", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Health scan failed");
      }
      setReport(data.data.report);
      setTasks(data.data.tasks);
      setMsg("Website Health Scan completed and recommendations updated.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Health scan failed");
    } finally {
      setScanning(false);
    }
  }

  async function handleTaskDecision(
    taskId: string,
    status: ImprovementStatus,
    resolutionNotes?: string
  ) {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/health", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status, resolutionNotes }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Failed to update improvement task");
      return;
    }
    setTasks(data.data.tasks);
    setMsg(`Improvement item updated to "${status.replace("_", " ")}".`);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {t.title}
          </h2>
          <p className="text-xs text-slate-500">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {canBackup && (
            <>
              <a
                href="/api/admin/backup"
                className="btn-outline !py-2 !text-xs"
              >
                <Download className="h-4 w-4" /> {t.exportBackup}
              </a>
              <label className="btn-outline !py-2 !text-xs cursor-pointer">
                {lang === "ar" ? "استعادة نسخة (JSON)" : "Restore Backup"}
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setMsg(null);
                    setErr(null);
                    try {
                      const text = await file.text();
                      const res = await fetch("/api/admin/backup", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: text,
                      });
                      const json = await res.json();
                      if (!res.ok || !json.ok) {
                        throw new Error(json.error || "Restore failed");
                      }
                      setMsg(
                        lang === "ar"
                          ? `تمت استعادة ${json.data.restoredCounts} سجل مع حفظ نسخة احتياطية قبل الاستعادة.`
                          : `Restored ${json.data.restoredCounts} records cleanly.`
                      );
                    } catch (ex) {
                      setErr(ex instanceof Error ? ex.message : "Restore failed");
                    }
                  }}
                />
              </label>
            </>
          )}
          <button
            type="button"
            disabled={scanning}
            onClick={handleRunScan}
            data-testid="run-health-scan-btn"
            className="btn-gold !py-2 !text-xs"
          >
            <RefreshCw className={`h-4 w-4 ${scanning ? "animate-spin" : ""}`} />
            {scanning ? t.scanning : t.runScanBtn}
          </button>
        </div>
      </div>

      {(msg || err) && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            err ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {err || msg}
        </div>
      )}

      {report ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="card-hotel p-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Activity className="h-4 w-4 text-gold-600" /> {t.score}
              </div>
              <div
                data-testid="health-score-value"
                className="mt-2 text-3xl font-bold text-navy-900"
              >
                {report.overallScore} / 100
              </div>
            </div>
            <div className="card-hotel p-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Database className="h-4 w-4 text-gold-600" /> {t.database}
              </div>
              <div className="mt-2 text-sm font-bold text-emerald-700">
                {report.summary.databaseConnected ? t.connected : t.disconnected} (
                {report.summary.databaseDriver.toUpperCase()})
              </div>
            </div>
            <div className="card-hotel p-5">
              <div className="text-xs text-slate-500">{t.brokenLinksAssets}</div>
              <div className="mt-2 text-2xl font-bold text-navy-900">
                {report.summary.brokenInternalLinks.length +
                  report.summary.missingPublicAssets.length}
              </div>
            </div>
            <div className="card-hotel p-5">
              <div className="text-xs text-slate-500">{t.placeholderUnapproved}</div>
              <div className="mt-2 text-2xl font-bold text-amber-700">
                {report.summary.placeholderImageCount} /{" "}
                {report.summary.unapprovedMediaCount}
              </div>
            </div>
            <div className="card-hotel p-5">
              <div className="text-xs text-slate-500">{t.missingTranslations}</div>
              <div className="mt-2 text-2xl font-bold text-navy-900">
                {report.summary.missingTranslationKeys.length}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-hotel p-5 space-y-3">
              <h3 className="text-sm font-semibold text-navy-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-gold-600" />
                {t.securityTitle}
              </h3>
              {report.summary.securityAlerts.length === 0 ? (
                <p className="text-xs text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> {t.securityNominal}
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {report.summary.securityAlerts.map((a) => (
                    <li key={a} className="flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card-hotel p-5 space-y-3">
              <h3 className="text-sm font-semibold text-navy-900">
                {t.seoPerfTitle}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {report.summary.performanceNotes.map((n) => (
                  <li key={n}>• {n}</li>
                ))}
                {report.summary.seoIssues.length === 0 ? (
                  <li className="text-emerald-700">• {t.seoNominal}</li>
                ) : (
                  report.summary.seoIssues.map((s) => (
                    <li key={s} className="text-amber-700">
                      • {s}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="card-hotel p-8 text-center text-sm text-slate-600">
          {t.noScanYet}
        </div>
      )}

      {/* Improvement Workflow Queue */}
      <div className="card-hotel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-semibold text-navy-900">
            {t.workflowTitle}
          </h3>
          <span className="text-xs text-slate-500">
            {tasks.length} {t.trackedItems}
          </span>
        </div>

        {tasks.length === 0 ? (
          <p className="text-sm text-slate-500">{t.noScanYet}</p>
        ) : (
          <div className="divide-y divide-sand-200">
            {tasks.map((task) => (
              <div key={task.id} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={SEVERITY_VARIANT[task.severity]}>
                      {task.severity.toUpperCase()}
                    </Badge>
                    <Badge variant={TASK_VARIANT[task.status]}>
                      {task.status.replace("_", " ")}
                    </Badge>
                    <strong className="text-sm text-navy-900">
                      {task.title}
                    </strong>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {task.category}
                  </span>
                </div>

                <p className="text-xs text-slate-600">{task.description}</p>
                <p className="text-xs font-medium text-navy-800">
                  {t.recommendationLabel} {task.recommendation}
                </p>

                {canApprove && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {task.status === "pending_approval" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleTaskDecision(
                              task.id,
                              "approved",
                              "Approved by administrator for implementation"
                            )
                          }
                          className="btn-gold !py-1 !px-3 !text-xs"
                        >
                          {t.approveBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleTaskDecision(
                              task.id,
                              "rejected",
                              "Deferred by administrator"
                            )
                          }
                          className="btn-outline !py-1 !px-3 !text-xs"
                        >
                          {t.rejectBtn}
                        </button>
                      </>
                    )}
                    {task.status === "approved" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleTaskDecision(
                            task.id,
                            "implemented",
                            "Implemented and ready for verification"
                          )
                        }
                        className="btn-primary !py-1 !px-3 !text-xs"
                      >
                        {t.markImplBtn}
                      </button>
                    )}
                    {task.status === "implemented" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleTaskDecision(
                            task.id,
                            "verified",
                            "Verified on live website"
                          )
                        }
                        className="btn-gold !py-1 !px-3 !text-xs"
                      >
                        {t.verifyCloseBtn}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
