"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PlayCircle } from "lucide-react";

interface DemoData {
  summary: {
    total_incidents: number;
    known_offenders: number;
    total_firs: number;
    total_evidence: number;
  };
  modules: { name: string; path: string }[];
}

const DEFAULT_MODULES = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Incidents", path: "/crimes" },
  { name: "FIR Tracking", path: "/fir" },
  { name: "Evidence", path: "/evidence" },
  { name: "Offender Registry", path: "/offenders" },
  { name: "Police Index", path: "/officers" },
  { name: "Victim Registry", path: "/victims" },
  { name: "Analytics", path: "/analytics" },
  { name: "Crime Map", path: "/map" },
  { name: "Reports", path: "/reports" },
];

export default function DemoHomePage() {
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
          <h1 className="page-title">Crime Record &amp; Pattern Analysis</h1>
          <p className="page-subtitle">
            Operations console overview — watch the walkthrough or jump into any module below.
          </p>
        </div>
        <Link href="/dashboard" className="btn btn-primary">
          Open Dashboard <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="panel" style={{ marginBottom: "1.25rem", padding: "1rem" }}>
        <video
          src="/demo/brag.mp4"
          poster="/demo/brag.jpg"
          controls
          controlsList="nodownload"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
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
          {DEFAULT_MODULES.map((m) => (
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
