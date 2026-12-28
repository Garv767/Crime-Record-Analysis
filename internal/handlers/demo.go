package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/Garv767/Crime-Record-Analysis/internal/database"
)

// DemoModule describes one interactive module in the CRPA console.
type DemoModule struct {
	Name string `json:"name"`
	Path string `json:"path"`
}

// DemoSummary holds live or fallback counts for the demo endpoint.
type DemoSummary struct {
	TotalIncidents  int `json:"total_incidents"`
	KnownOffenders  int `json:"known_offenders"`
	RepeatOffenders int `json:"repeat_offenders"`
	HighRiskZones   int `json:"high_risk_zones"`
	TotalFIRs       int `json:"total_firs"`
	TotalEvidence   int `json:"total_evidence"`
}

// DemoResponse is returned by GET /api/demo.
type DemoResponse struct {
	Status    string       `json:"status"`
	Project   string       `json:"project"`
	Database  string       `json:"database"`
	Timestamp string       `json:"timestamp"`
	VideoPath string       `json:"video_path"`
	Summary   DemoSummary  `json:"summary"`
	Modules   []DemoModule `json:"modules"`
}

// GetDemo handles GET /api/demo and returns project metadata, module routes,
// and live database counts when PostgreSQL is reachable.
func GetDemo(w http.ResponseWriter, r *http.Request) {
	resp := DemoResponse{
		Status:    "ok",
		Project:   "Crime Record and Pattern Analysis (CRPA)",
		Database:  "unavailable",
		Timestamp: time.Now().UTC().Format(time.RFC3339),
		VideoPath: "brag-output/brag.mp4",
		Summary: DemoSummary{
			TotalIncidents:  34,
			KnownOffenders:  10,
			RepeatOffenders: 7,
			HighRiskZones:   4,
			TotalFIRs:       12,
			TotalEvidence:   14,
		},
		Modules: []DemoModule{
			{Name: "Dashboard", Path: "/"},
			{Name: "Incidents", Path: "/crimes"},
			{Name: "FIR Tracking", Path: "/fir"},
			{Name: "Evidence", Path: "/evidence"},
			{Name: "Offender Registry", Path: "/offenders"},
			{Name: "Police Index", Path: "/officers"},
			{Name: "Victim Registry", Path: "/victims"},
			{Name: "Analytics", Path: "/analytics"},
			{Name: "Crime Map", Path: "/map"},
			{Name: "Reports", Path: "/reports"},
		},
	}

	if pool, err := database.ConnectDB(); err == nil && pool != nil {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		var live DemoSummary
		query := `
			SELECT
				(SELECT count(*) FROM public.CRPA_crimes),
				(SELECT count(*) FROM public.CRPA_offenders),
				(SELECT count(*) FROM public.CRPA_offenders WHERE previous_crimes_count > 0),
				(SELECT count(*) FROM public.CRPA_locations WHERE risk_level >= 7),
				(SELECT count(*) FROM public.CRPA_fir_records),
				(SELECT count(*) FROM public.CRPA_evidence)
		`
		if err := pool.QueryRow(ctx, query).Scan(
			&live.TotalIncidents,
			&live.KnownOffenders,
			&live.RepeatOffenders,
			&live.HighRiskZones,
			&live.TotalFIRs,
			&live.TotalEvidence,
		); err == nil {
			resp.Database = "connected"
			resp.Summary = live
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}
