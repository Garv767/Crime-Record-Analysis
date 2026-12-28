package router

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/Garv767/Crime-Record-Analysis/internal/handlers"
)

// SetupRouter registers all routes and returns the configured chi router.
func SetupRouter() *chi.Mux {
	r := chi.NewRouter()

	// Global middleware
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(corsMiddleware)

	// Health check
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ok"}`))
	})

	// API Routes
	r.Route("/api", func(r chi.Router) {
		r.Get("/demo", handlers.GetDemo)
		r.Get("/locations", handlers.GetLocations)
		r.Get("/crimes", handlers.GetCrimes)
		r.Post("/crimes", handlers.CreateCrime)
		r.Get("/crime-types", handlers.GetCrimeTypes)
		r.Get("/offenders", handlers.GetOffenders)
		r.Post("/offenders/link", handlers.LinkOffenderToCrime)
		r.Get("/hotspots", handlers.GetHotspots)
		r.Get("/victims", handlers.GetVictims)
		r.Post("/victims", handlers.CreateVictim)
		r.Get("/officers", handlers.GetOfficers)
		r.Post("/officers", handlers.CreateOfficer)
		r.Get("/evidence", handlers.GetEvidence)
		r.Post("/evidence", handlers.CreateEvidence)
		r.Get("/fir", handlers.GetFIRs)
		r.Post("/fir", handlers.CreateFIR)
		r.Put("/fir/{fir_id}", handlers.UpdateFIRStatus)
	})

	return r
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
