"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid,
} from "recharts";
import {
  AlertTriangle, Users, Repeat, Flame, ArrowUpRight, MapPin, Plus,
} from "lucide-react";
import { getCrimes, getOffenders, getHotspots, Crime, Offender, Hotspot } from "../../lib/api";
import SQLFooter from "../components/SQLFooter";
import { CHART_PALETTE, chartTooltip, chartAxisTick } from "../components/chartTheme";

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function crimesByType(crimes: Crime[]) {
  const counts: Record<string, number> = {};
  crimes.forEach((c) => {
    counts[c.crime_type] = (counts[c.crime_type] ?? 0) + 1;
  });
  return Object.entries(counts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
}

const SQL_QUERY = `SELECT
  count(crime_id) AS total_incidents,
  (SELECT count(*) FROM CRPA_offenders) AS known_offenders,
  (SELECT count(*) FROM CRPA_offenders WHERE previous_crimes_count > 0) AS repeat_offenders,
  (SELECT count(*) FROM CRPA_locations WHERE risk_level >= 7) AS high_risk_zones
FROM CRPA_crimes;`;

export default function Dashboard() {
  const [crimes, setCrimes] = useState<Crime[]>([]);
  const [offenders, setOffenders] = useState<Offender[]>([]);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getCrimes(), getOffenders(), getHotspots()])
      .then(([c, o, h]) => {
        setCrimes(c);
        setOffenders(o);
        setHotspots(h);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const highRiskZones = hotspots.filter((h) => h.risk_level >= 7).length;
  const repeatOffenders = offenders.filter((o) => o.previous_crimes_count > 0).length;
  const byType = crimesByType(crimes);

  if (loading) return <div className="state-loading">Connecting to CRPA API…</div>;
  if (error)   return <div className="state-empty" style={{ color: "var(--accent)" }}>Error: {error}</div>;

  const stats: {
    label: string;
    value: number;
    cls: string;
    icon: typeof AlertTriangle;
    color?: string;
  }[] = [
    { label: "Total Incidents",  value: crimes.length,    cls: "accent", icon: AlertTriangle },
    { label: "Known Offenders",  value: offenders.length, cls: "",       icon: Users },
    { label: "Repeat Offenders", value: repeatOffenders,  cls: "amber",  icon: Repeat },
    { label: "High-Risk Zones",  value: highRiskZones,    cls: "",       icon: Flame, color: "var(--risk-high)" },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Command Dashboard</h1>
          <p className="page-subtitle">Chennai Metropolitan Area — live intelligence feed</p>
        </div>
        <Link href="/fir" className="btn btn-primary">
          <Plus size={15} /> File New FIR
        </Link>
      </div>

      {/* Stat Bar */}
      <div className="stat-grid">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div className="stat-card" key={s.label}>
              <div className="stat-card-head">
                <div className="label">{s.label}</div>
                <span className="stat-icon"><Icon size={16} /></span>
              </div>
              <div className={`stat-value ${s.cls}`} style={s.color ? { color: s.color } : undefined}>
                {s.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] gap-5 items-start">
        {/* Recent Incidents */}
        <div className="w-full min-w-0">
          <div className="section-header">
            <span className="section-title">Recent Incidents</span>
            <Link href="/crimes" className="btn btn-ghost" style={{ padding: "0.35rem 0.7rem", fontSize: "0.72rem" }}>
              View All <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="data-table-wrap">
            <div className="data-table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Type</th>
                    <th className="h-hidden sm:table-cell">Location</th>
                    <th className="h-hidden md:table-cell">Date</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {crimes.slice(0, 8).map((c) => (
                    <tr key={c.crime_id}>
                      <td className="mono">#{c.crime_id}</td>
                      <td style={{ fontWeight: 500 }}>{c.crime_type}</td>
                      <td className="secondary-text h-hidden sm:table-cell">{c.area_name}</td>
                      <td className="mono h-hidden md:table-cell">{fmtDate(c.occurrence_timestamp)}</td>
                      <td>
                        <span className={`badge ${c.risk_level >= 7 ? "badge-high" : c.risk_level >= 4 ? "badge-medium" : "badge-low"}`}>
                          {c.risk_level}/10
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-5 min-w-0 w-full">
          {/* Crimes by Type */}
          <div className="w-full min-w-0">
            <div className="section-header">
              <span className="section-title">Crimes by Type</span>
            </div>
            <div className="card min-w-0">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={byType} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
                  <CartesianGrid horizontal={false} stroke="var(--border-dim)" />
                  <XAxis type="number" tick={chartAxisTick} allowDecimals={false} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
                  <YAxis dataKey="type" type="category" width={82} tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <Tooltip {...chartTooltip} cursor={{ fill: "var(--bg-hover)" }} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={16}>
                    {byType.map((_, i) => (
                      <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Highest-risk area */}
          {hotspots.length > 0 && (
            <div className="card">
              <div className="label mb-2" style={{ marginBottom: "0.5rem" }}>Highest-Risk Area</div>
              <div className="flex items-center gap-2" style={{ marginBottom: "0.25rem" }}>
                <MapPin size={16} style={{ color: "var(--risk-high)" }} />
                <span style={{ fontSize: "1.1rem", fontWeight: 700 }}>{hotspots[0].area_name}</span>
              </div>
              <div className="secondary-text" style={{ fontSize: "0.78rem" }}>
                {hotspots[0].crime_count} incident{hotspots[0].crime_count !== 1 ? "s" : ""} · Risk {hotspots[0].risk_level}/10
              </div>
              <Link href="/map" className="btn btn-ghost w-full" style={{ marginTop: "0.9rem", fontSize: "0.76rem" }}>
                View Full Map <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
        </div>
      </div>

      <SQLFooter query={SQL_QUERY} />
    </>
  );
}
