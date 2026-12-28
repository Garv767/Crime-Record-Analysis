# Crime Record and Pattern Analysis (CRPA)

> A clean, modern operations console for crime intelligence — grouped navigation,
> a live command dashboard, geospatial hotspots, and full light/dark theming.

## Demo Video

[![CRPA Demo Video](brag-output/brag-preview.gif)](https://github.com/Garv767/Crime-Record-Analysis/raw/main/brag-output/brag.mp4)

> Click the preview above to watch or download the full 1080p demo with audio (`brag-output/brag.mp4`).

<details open>
  <summary><b>Command Dashboard</b></summary>
  <br>
  <img src="docs/dashboard.png" alt="CRPA command dashboard with KPI cards and recent-incident feed">
</details>

<details>
  <summary><b>Incident Records</b></summary>
  <br>
  <img src="docs/incidents.png" alt="Searchable, filterable incident records table">
</details>

<details>
  <summary><b>Geospatial Hotspot Map</b></summary>
  <br>
  <img src="docs/map.png" alt="Crime hotspot map over Chennai with risk-graded markers and clustering">
</details>

<details>
  <summary><b>Pattern Analytics</b></summary>
  <br>
  <img src="docs/analytics.png" alt="Incident frequency, risk distribution and time-of-day analytics charts">
</details>

<details>
  <summary><b>FIR Management</b></summary>
  <br>
  <img src="docs/fir_tracking.png" alt="First Information Report filing and tracking interface">
</details>

<details>
  <summary><b>Light Mode</b></summary>
  <br>
  <img src="docs/dashboard-light.png" alt="The same dashboard rendered in the built-in light theme">
</details>

## Overview

A full-stack crime intelligence system for law enforcement. Officers can track incidents, profile offenders, view crime hotspots on a live map, and file First Information Reports — all backed by a PostgreSQL database on Supabase.

The frontend is a clean, SaaS-style operations console with a cohesive design system, responsive layouts for every screen size, and a built-in light/dark theme.

---

## User Interface

The console is built around a single design system driven by CSS custom properties, so every surface, chart and badge responds to the active theme.

- **Light & dark themes** — toggle in the header, persisted to `localStorage`, with a no-flash init so the chosen theme is applied before first paint.
- **Grouped sidebar navigation** — Operations · People · Intelligence, each with its own icon, plus a custom shield-and-trend brand mark.
- **Quick-nav search** — the header search filters every destination and routes you there on Enter or click.
- **Consistent card system** — shared rounded cards, pill badges, tables and progress bars across all pages.
- **Fully responsive** — sidebar collapses to a drawer and grids reflow down to mobile widths.

---

## Tech Stack

| Layer       | Technology                                             |
|-------------|--------------------------------------------------------|
| Database    | PostgreSQL (Supabase)                                  |
| Backend     | Go 1.25 · chi router · pgx/v5                          |
| Frontend    | Next.js 16 · React 19 · TypeScript · Tailwind CSS v4   |
| UI / Design | Inter + JetBrains Mono · custom light/dark design system |
| Map         | React-Leaflet · Esri dark-gray basemap (keyless)       |
| Charts      | Recharts                                               |

---

## Project Structure

```
Crime-Record-Analysis/
├── api/              # Go backend
│   ├── cmd/main.go           # Entry point, route registration
│   ├── internal/
│   │   ├── database/db.go    # Supabase connection via pgx
│   │   ├── handlers/         # One file per endpoint
│   │   └── models/models.go  # Shared struct definitions
│   ├── .env.example          # Copy to .env and fill in DATABASE_URL
│   └── go.mod
├── frontend/         # Next.js app
│   ├── app/
│   │   ├── components/       # Sidebar, Header, Logo, ThemeToggle, chartTheme
│   │   ├── globals.css       # Design tokens + light/dark themes
│   │   ├── icon.svg          # Brand favicon
│   │   ├── crimes/page.tsx   # Incidents
│   │   ├── offenders/page.tsx
│   │   ├── officers/page.tsx
│   │   ├── victims/page.tsx
│   │   ├── evidence/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── reports/page.tsx
│   │   ├── map/page.tsx + MapView.tsx
│   │   ├── fir/page.tsx
│   │   └── page.tsx          # Dashboard
│   └── lib/api.ts            # Centralised Go API client
└── db/
    ├── new.sql                # DDL — CREATE TABLE statements
    └── insert.sql             # Seed data (10 Chennai locations + crimes)
```

---

## Setup

### 1. Database

Run `db/new.sql` then `db/insert.sql` in the Supabase SQL Editor.

### 2. Backend

```bash
cd api
cp .env.example .env        # Add your Supabase DATABASE_URL
go run ./cmd/main.go        # Starts on http://localhost:8080
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                 # Starts on http://localhost:3000
```

---

## API Routes

| Method | Route            | Description                                      |
|--------|------------------|--------------------------------------------------|
| GET    | `/health`        | Server health check                              |
| GET    | `/api/locations` | All tracked locations with lat/long + risk level |
| GET    | `/api/crimes`    | All incidents, joined with location. `?type=` filter supported |
| GET    | `/api/offenders` | All offenders ordered by repeat-crime count      |
| GET    | `/api/hotspots`  | Crime counts grouped by location (for map)       |
| GET    | `/api/fir`       | Fetch all filed FIRs with joined details         |
| POST   | `/api/fir`       | File a new FIR (runs a DB transaction)           |
| PUT    | `/api/fir/{id}`  | Update FIR investigation status                  |
| GET    | `/api/audit`     | View system-wide audit trail                     |

### POST /api/fir — Request Body

```json
{
  "crime_id":   1,
  "officer_id": 3,
  "status":     "Open",
  "victim_name":    "R. Subramanian",
  "victim_age":     45,
  "victim_contact": "+91 9876543210",
  "victim_address": "Chennai, Tamil Nadu"
}
```

`status` must be one of: `"Open"`, `"Closed"`, `"Under Investigation"`.

---

## Technical Accountability (Audit Trail)

The system automatically logs critical actions to ensure transparency and integrity:
- **CREATE_FIR**: Logged when a new report is filed, including the officer's name and linked incident.
- **IDENTIFY_OFFENDER**: Logged when an offender is linked to a crime.
- **EVIDENCE_LOGGED**: Logged when new evidence is registered.
