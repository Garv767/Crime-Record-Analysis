// frontend/app/components/Header.tsx
// Fixed top bar: mobile menu toggle, quick-nav search, theme toggle, status.
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Menu, Bell, CornerDownLeft } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

// Flat destination list for the quick-nav search.
const DESTINATIONS = [
  { href: "/",          label: "Dashboard",         hint: "Command overview" },
  { href: "/crimes",    label: "Incidents",         hint: "Crime records" },
  { href: "/fir",       label: "FIR Tracking",      hint: "First Information Reports" },
  { href: "/evidence",  label: "Evidence",          hint: "Chain of custody" },
  { href: "/offenders", label: "Offender Registry", hint: "Suspects & recidivists" },
  { href: "/officers",  label: "Police Index",      hint: "Personnel roster" },
  { href: "/victims",   label: "Victim Registry",   hint: "Protected records" },
  { href: "/analytics", label: "Analytics",         hint: "Patterns & trends" },
  { href: "/map",       label: "Crime Map",         hint: "Geospatial hotspots" },
  { href: "/reports",   label: "Reports",           hint: "Document generation" },
];

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const q = query.trim().toLowerCase();
  const results = q
    ? DESTINATIONS.filter(
        (d) => d.label.toLowerCase().includes(q) || d.hint.toLowerCase().includes(q)
      )
    : DESTINATIONS;

  const go = (href: string) => {
    setQuery("");
    setOpen(false);
    router.push(href);
  };

  return (
    <header className="header">
      <button
        className="icon-btn lg:hidden -ml-1"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Menu size={20} />
      </button>

      <div className="header-search-wrap">
        <div className="header-search">
          <Search size={15} className="text-secondary shrink-0" />
          <input
            type="text"
            placeholder="Jump to… incidents, FIRs, map"
            className="header-search-input min-w-0"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setOpen(false), 120);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) go(results[0].href);
              if (e.key === "Escape") { setOpen(false); (e.target as HTMLInputElement).blur(); }
            }}
          />
        </div>

        {open && (
          <div
            className="search-results"
            onMouseDown={() => blurTimer.current && clearTimeout(blurTimer.current)}
          >
            {results.length === 0 ? (
              <div className="search-empty">No matching section</div>
            ) : (
              results.map((d, i) => (
                <button
                  key={d.href}
                  className="search-result"
                  onClick={() => go(d.href)}
                >
                  <div className="search-result-main">
                    <span className="search-result-label">{d.label}</span>
                    <span className="search-result-hint">{d.hint}</span>
                  </div>
                  {i === 0 && q && <CornerDownLeft size={13} className="text-dim" />}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="header-actions">
        <span className="status-pill h-hidden md:inline-flex">
          <span className="status-dot" />
          System Online
        </span>
        <ThemeToggle />
        <button className="icon-btn h-hidden sm:flex" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <span className="avatar" title="Duty Officer">DO</span>
      </div>
    </header>
  );
}
