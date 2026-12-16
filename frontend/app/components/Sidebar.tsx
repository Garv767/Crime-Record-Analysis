// frontend/app/components/Sidebar.tsx
// Persistent vertical navigation sidebar.
// Groups routes into Operations / People / Intelligence and highlights the
// active route via Next.js usePathname.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  AlertTriangle,
  FileText,
  UserX,
  Shield,
  HeartHandshake,
  FlaskConical,
  LineChart,
  FileBarChart,
  Map as MapIcon,
  ShieldCheck,
} from "lucide-react";

// Navigation entries grouped into sections.
const NAV_GROUPS = [
  {
    label: "Operations",
    items: [
      { href: "/",          label: "Dashboard",      icon: LayoutDashboard },
      { href: "/crimes",    label: "Incidents",      icon: AlertTriangle   },
      { href: "/fir",       label: "FIR Tracking",   icon: FileText        },
      { href: "/evidence",  label: "Evidence",       icon: FlaskConical    },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/offenders", label: "Offender Registry", icon: UserX          },
      { href: "/officers",  label: "Police Index",      icon: Shield         },
      { href: "/victims",   label: "Victim Registry",   icon: HeartHandshake },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/analytics", label: "Analytics",  icon: LineChart    },
      { href: "/map",       label: "Crime Map",  icon: MapIcon      },
      { href: "/reports",   label: "Reports",    icon: FileBarChart },
    ],
  },
] as const;

export default function Sidebar({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-[95]"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        {/* Brand */}
        <div className="sidebar-logo">
          <span className="sidebar-logo-mark">
            <ShieldCheck size={19} strokeWidth={2.2} />
          </span>
          <div>
            <div className="sidebar-logo-title">CRPA</div>
            <div className="sidebar-logo-sub">Crime Intelligence</div>
          </div>
        </div>

        {/* Grouped navigation */}
        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div className="sidebar-group" key={group.label}>
              <div className="sidebar-group-label">{group.label}</div>
              {group.items.map(({ href, label, icon: Icon }) => {
                const isActive =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`sidebar-link ${isActive ? "active" : ""}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <Icon size={17} strokeWidth={2} />
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer status */}
        <div className="sidebar-footer">
          <span className="status-dot" />
          Chennai Metro · Live
        </div>
      </aside>
    </>
  );
}
