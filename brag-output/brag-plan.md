# Brag Plan — Crime Record & Pattern Analysis (CRPA)

- **Target:** `C:\Users\garvr\Cooking\Crime-Record-Analysis`
- **Format:** `landscape` (1920×1080, 30 fps)
- **Duration:** `32.0s` (960 frames)
- **Tone:** `cinematic` — dramatic trailer-scale claims and motion, grounded in CRPA's unified operations console.
- **Tempo:** `120 BPM` (beat every 0.5s / 15 frames; bar every 2.0s / 60 frames).

## UI Consistency & Full Feature Coverage

Every app scene renders inside the **exact same 10-item grouped sidebar** (`Operations`: Dashboard, Incidents, FIR Tracking, Evidence; `People`: Offender Registry, Police Index, Victim Registry; `Intelligence`: Analytics, Crime Map, Reports) and **top quick-nav header bar** (`Jump to… incidents, FIRs, map`, theme toggle, live API indicator), with only the active sidebar item and main pane changing.

## Privacy & Fictional Stand-ins

No `.env` values, Supabase keys, or real personal data are used. All incident IDs, officer/offender/victim stand-ins, and FIR numbers are fictional (`#4092`, `FIR-2026-0841`, `Unit #14`, `Subject #O-104`) paired with public Chennai neighborhood names from `db/insert.sql`.

## Storyboard (32.0s = 960 frames @ 30fps)

| Scene | Time | Frames | Active Nav | Feature Highlight |
|---|---|---|---|---|
| **1. Hook** | 0.0s – 3.0s | 0 – 90 | — | Crimson radar pulse + CRPA shield + `"EVERY INCIDENT LEAVES A PATTERN."` |
| **2. Command Dashboard** | 3.0s – 7.0s | 90 – 210 | `Dashboard` | 4 KPI cards count up (`48`, `19`, `7`, `4`) + live Recent Incidents feed |
| **3. Incidents & Evidence** | 7.0s – 11.5s | 210 – 345 | `Incidents` / `Evidence` | Filterable Incident Records table + Evidence chain-of-custody tracker |
| **4. Atomic FIR Tracking** | 11.5s – 15.5s | 345 – 465 | `FIR Tracking` | `Open` → `Under Investigation` → `Closed` + `POST /api/fir` DB transaction toast |
| **5. People & Registries** | 15.5s – 20.0s | 465 – 600 | `Offender Registry` | Repeat-offender threat levels + crime-link panel, Police Index & Victim Registry |
| **6. Geospatial Hotspot Map** | 20.0s – 24.5s | 600 – 735 | `Crime Map` | Chennai hotspot clustering (`T. Nagar 9/10`, `Anna Nagar`, `Velachery`, `Guindy`, `Adyar`) |
| **7. Analytics, Reports & Theme** | 24.5s – 29.5s | 735 – 885 | `Analytics` | Category bar chart, `SQLFooter`, Reporting Engine templates + Dark → Light theme sweep |
| **8. Outro** | 29.5s – 32.0s | 885 – 960 | — | CRPA shield + `"10 Modules · Atomic Transactions · Real-Time Intelligence"` |
