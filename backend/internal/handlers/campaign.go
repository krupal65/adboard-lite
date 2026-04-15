package handlers

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/yourusername/adboard-lite/backend/internal/auth"
	"github.com/yourusername/adboard-lite/backend/internal/cache"
	"github.com/yourusername/adboard-lite/backend/internal/models"
	"github.com/yourusername/adboard-lite/backend/internal/repo"
)

type Campaign struct {
	camps   *repo.CampaignRepo
	metrics *repo.MetricRepo
	cache   *cache.Cache
	log     *slog.Logger
}

func NewCampaign(c *repo.CampaignRepo, m *repo.MetricRepo, cc *cache.Cache, log *slog.Logger) *Campaign {
	return &Campaign{camps: c, metrics: m, cache: cc, log: log}
}

type campaignReq struct {
	Name        string  `json:"name"`
	Platform    string  `json:"platform"`
	Status      string  `json:"status"`
	DailyBudget float64 `json:"daily_budget"`
}

func (h *Campaign) List(w http.ResponseWriter, r *http.Request) {
	const key = "campaigns:list"
	if b, ok := h.cache.Get(r.Context(), key); ok {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("X-Cache", "HIT")
		_, _ = w.Write(b)
		return
	}
	list, err := h.camps.List(r.Context())
	if err != nil {
		writeErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	b, _ := json.Marshal(list)
	h.cache.Set(r.Context(), key, b)
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Cache", "MISS")
	_, _ = w.Write(b)
}

func (h *Campaign) Get(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeErr(w, http.StatusBadRequest, "invalid id")
		return
	}
	c, err := h.camps.Get(r.Context(), id)
	if err != nil {
		writeErr(w, http.StatusNotFound, "not found")
		return
	}
	writeJSON(w, http.StatusOK, c)
}

func (h *Campaign) Create(w http.ResponseWriter, r *http.Request) {
	var in campaignReq
	if err := decode(r, &in); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid json")
		return
	}
	if in.Name == "" || (in.Platform != "google" && in.Platform != "facebook") {
		writeErr(w, http.StatusBadRequest, "name and platform (google|facebook) required")
		return
	}
	if in.Status == "" {
		in.Status = "active"
	}
	claims := auth.FromContext(r.Context())
	var owner *uuid.UUID
	if claims != nil {
		if id, err := uuid.Parse(claims.UserID); err == nil {
			owner = &id
		}
	}
	c, err := h.camps.Create(r.Context(), &models.Campaign{
		Name: in.Name, Platform: in.Platform, Status: in.Status,
		DailyBudget: in.DailyBudget, OwnerID: owner,
	})
	if err != nil {
		writeErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.cache.Invalidate(r.Context(), "campaigns:list")
	writeJSON(w, http.StatusCreated, c)
}

func (h *Campaign) Update(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeErr(w, http.StatusBadRequest, "invalid id")
		return
	}
	var in campaignReq
	if err := decode(r, &in); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid json")
		return
	}
	c, err := h.camps.Update(r.Context(), &models.Campaign{
		ID: id, Name: in.Name, Platform: in.Platform,
		Status: in.Status, DailyBudget: in.DailyBudget,
	})
	if err != nil {
		writeErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.cache.Invalidate(r.Context(), "campaigns:list")
	writeJSON(w, http.StatusOK, c)
}

func (h *Campaign) Delete(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeErr(w, http.StatusBadRequest, "invalid id")
		return
	}
	if err := h.camps.Delete(r.Context(), id); err != nil {
		writeErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.cache.Invalidate(r.Context(), "campaigns:list")
	w.WriteHeader(http.StatusNoContent)
}

func (h *Campaign) Metrics(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeErr(w, http.StatusBadRequest, "invalid id")
		return
	}
	window := 24 * time.Hour
	switch r.URL.Query().Get("window") {
	case "2d":
		window = 48 * time.Hour
	case "7d":
		window = 7 * 24 * time.Hour
	case "30d":
		window = 30 * 24 * time.Hour
	}
	list, err := h.metrics.ListSince(r.Context(), id, window)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, list)
}
