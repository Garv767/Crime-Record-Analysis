"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Database, PlayCircle } from "lucide-react";

interface DemoData {
  status: string;
  project: string;
  database: string;
  timestamp: string;
  summary: {
    total_incidents: number;
    known_offenders: number;
    repeat_offenders: number;
    high_risk_zones: number;
    total_firs: number;
    total_evidence: number;
  };
  modules: { name: string; path: string }[];
}

export default function DemoPage() {
  const [data, setData] = useState<DemoData | null>(null);

  useEffect(() => {
    fetch("/api/demo")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .catch(() => {});
  }, []);

  const summary = data?.summary;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">CRPA Live Demo</h1>
          <p className="page-subtitle">
            Interactive overview and live API telemetry from <code className="mono">/api/demo</code>
          </p>
        </div>
        <span className="badge badge-low" style={{ gap: "0.4rem" }}>
          <Database size={12} />
          {data ? `DB: ${data.database}` : "Connecting…"}
        </span>
      </div>

      <div className="panel" style={{ marginBottom: "1.25rem", padding: "1rem" }}>
        <video
          src="/demo/brag.mp4"
          poster="/demo/brag.jpg"
          controls
          playsInline
          style={{
            width: "100%",
            borderRadius: "var(--radius-md)",
            display: "block",
            background: "var(--bg-base)",
          }}
        />
      </div>

      {summary && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">Total Incidents</div>
            <div className="stat-value accent">{summary.total_incidents}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Known Offenders</div>
            <div className="stat-value">{summary.known_offenders}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Filed FIRs</div>
            <div className="stat-value amber">{summary.total_firs}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Evidence Items</div>
            <div className="stat-value">{summary.total_evidence}</div>
          </div>
        </div>
      )}

      <div className="panel" style={{ marginTop: "1rem" }}>
        <div className="panel-header">
          <span className="panel-title flex items-center gap-2">
            <PlayCircle size={15} className="text-accent" /> Console Modules
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-3">
          {(data?.modules ?? [
            { name: "Dashboard", path: "/" },
            { name: "Incidents", path: "/crimes" },
            { name: "FIR Tracking", path: "/fir" },
            { name: "Evidence", path: "/evidence" },
            { name: "Offender Registry", path: "/offenders" },
            { name: "Police Index", path: "/officers" },
            { name: "Victim Registry", path: "/victims" },
            { name: "Analytics", path: "/analytics" },
            { name: "Crime Map", path: "/map" },
            { name: "Reports", path: "/reports" },
          ]).map((m) => (
            <Link
              key={m.path}
              href={m.path}
              className="btn btn-ghost justify-between"
              style={{ padding: "0.65rem 0.85rem" }}
            >
              <span>{m.name}</span>
              <ArrowUpRight size={13} />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
