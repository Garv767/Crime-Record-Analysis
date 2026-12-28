// frontend/app/analytics/page.tsx
"use client";

import { TrendingUp, Clock, Repeat } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, Cell, PieChart, Pie,
} from "recharts";

import { useEffect, useState } from "react";
import { getCrimes, getOffenders, Crime, Offender } from "../../lib/api";
import SQLFooter from "../components/SQLFooter";
import { CHART_PALETTE, chartTooltip, chartAxisTick } from "../components/chartTheme";

const SQL_QUERY = `SELECT
  crime_type,
  count(*) AS frequency,
  EXTRACT(HOUR FROM occurrence_timestamp) AS hour_of_day,
  date_trunc('month', occurrence_timestamp) AS incident_month
FROM public.CRPA_crimes
GROUP BY 1, 3, 4
ORDER BY incident_month DESC, frequency DESC;`;

export default function Analytics() {
  const [crimes, setCrimes] = useState<Crime[]>([]);
  const [offenders, setOffenders] = useState<Offender[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getCrimes(), getOffenders()])
      .then(([c, o]) => { setCrimes(c); setOffenders(o); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="state-loading">Processing historical data models…</div>;
  if (error)   return <div className="state-empty" style={{ color: "var(--accent)" }}>Error: {error}</div>;

  // Trailing 12 months ordered with the current month rightmost; ignore remaining days of the current month.
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const curMonth = now.getMonth();
  const curDay = now.getDate();
  const trendData = Array.from({ length: 12 }, (_, idx) => {
    const mIdx = (curMonth - 11 + idx + 12) % 12;
    const isCurrentMonth = idx === 11;
    const incidents = crimes.filter((c) => {
      const d = new Date(c.occurrence_timestamp);
      if (d.getMonth() !== mIdx) return false;
      if (isCurrentMonth && d.getDate() > curDay) return false;
      return true;
    }).length;
    return { month: months[mIdx], incidents };
  });

  // Risk category distribution by crime type.
  const types = Array.from(new Set(crimes.map((c) => c.crime_type)));
  const riskDistribution = types.map((t) => ({
    name: t,
    value: crimes.filter((c) => c.crime_type === t).length,
  }));

  // Time-of-day density in 6-hour blocks.
  const timeBlocks = [
    { label: "Night (00–06)", count: 0 },
    { label: "Morning (06–12)", count: 0 },
    { label: "Afternoon (12–18)", count: 0 },
    { label: "Evening (18–24)", count: 0 },
  ];
  crimes.forEach((c) => {
    const hour = new Date(c.occurrence_timestamp).getHours();
    if (hour < 6) timeBlocks[0].count++;
    else if (hour < 12) timeBlocks[1].count++;
    else if (hour < 18) timeBlocks[2].count++;
    else timeBlocks[3].count++;
  });

  // Recidivism — computed from real offender records.
  const repeat = offenders.filter((o) => o.previous_crimes_count > 0).length;
  const firstTime = Math.max(offenders.length - repeat, 0);
  const repeatPct = offenders.length ? Math.round((repeat / offenders.length) * 100) : 0;
  const recidivismData = [
    { name: "Repeat Offenders", value: repeat },
    { name: "First-Time", value: firstTime },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Historical patterns across incidents and offenders.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {/* Incident frequency trend */}
        <div className="card min-w-0">
          <div className="section-header">
            <span className="section-title flex items-center gap-2">
              <TrendingUp size={14} /> Incident Frequency — Monthly
            </span>
            <span className="text-dim mono" style={{ fontSize: "0.68rem" }}>{crimes.length} total</span>
          </div>
          <div className="h-[260px] sm:h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e63946" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#e63946" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border-dim)" />
                <XAxis dataKey="month" tick={chartAxisTick} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
                <YAxis tick={chartAxisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...chartTooltip} cursor={{ stroke: "var(--border)" }} />
                <Area type="monotone" dataKey="incidents" stroke="#e63946" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lower grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card min-w-0">
            <div className="section-header">
              <span className="section-title">Risk Category Distribution</span>
            </div>
            <div className="h-[210px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskDistribution} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                  <CartesianGrid vertical={false} stroke="var(--border-dim)" />
                  <XAxis dataKey="name" tick={chartAxisTick} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
                  <YAxis tick={chartAxisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip {...chartTooltip} cursor={{ fill: "var(--bg-hover)" }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={30}>
                    {riskDistribution.map((_, i) => (
                      <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card min-w-0">
            <div className="section-header">
              <span className="section-title flex items-center gap-2"><Clock size={14} /> Time-of-Day Density</span>
            </div>
            <div className="h-[210px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeBlocks} layout="vertical" margin={{ left: 8, right: 8 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="label" width={118} tick={chartAxisTick} axisLine={false} tickLine={false} />
                  <Tooltip {...chartTooltip} cursor={{ fill: "var(--bg-hover)" }} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={18}>
                    {timeBlocks.map((entry, i) => (
                      <Cell key={i} fill={entry.count > 5 ? "#e63946" : "#f59e0b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card min-w-0 lg:col-span-2">
            <div className="section-header">
              <span className="section-title flex items-center gap-2"><Repeat size={14} /> Offender Recidivism</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-full sm:w-[220px] h-[180px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={recidivismData} innerRadius={48} outerRadius={70} paddingAngle={4} dataKey="value" stroke="none">
                      <Cell fill="#e63946" />
                      <Cell fill="#2a2e3a" />
                    </Pie>
                    <Tooltip {...chartTooltip} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2">
                <div style={{ fontSize: "0.9rem" }}>
                  <span className="accent-text" style={{ fontWeight: 700, fontSize: "1.6rem" }}>{repeat}</span>
                  <span className="secondary-text"> of {offenders.length} offenders are repeat</span>
                </div>
                <div className="secondary-text" style={{ fontSize: "0.82rem", maxWidth: "28ch", lineHeight: 1.6 }}>
                  Repeat offenders make up <strong style={{ color: "var(--text-primary)" }}>{repeatPct}%</strong> of the registry — a focus group for proactive monitoring.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SQLFooter query={SQL_QUERY} />
    </>
  );
}
