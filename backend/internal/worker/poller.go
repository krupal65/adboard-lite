package worker

import (
	"context"
	"log/slog"
	"time"

	"github.com/yourusername/adboard-lite/backend/internal/cache"
	"github.com/yourusername/adboard-lite/backend/internal/models"
	"github.com/yourusername/adboard-lite/backend/internal/provider"
	"github.com/yourusername/adboard-lite/backend/internal/repo"
	"github.com/yourusername/adboard-lite/backend/internal/ws"
)

type Poller struct {
	camps    *repo.CampaignRepo
	metrics  *repo.MetricRepo
	prov     provider.Provider
	hub      *ws.Hub
	cache    *cache.Cache
	interval time.Duration
	log      *slog.Logger
}

func NewPoller(c *repo.CampaignRepo, m *repo.MetricRepo, p provider.Provider, h *ws.Hub, cc *cache.Cache, iv time.Duration, log *slog.Logger) *Poller {
	return &Poller{camps: c, metrics: m, prov: p, hub: h, cache: cc, interval: iv, log: log}
}

func (p *Poller) Start(ctx context.Context) {
	t := time.NewTicker(p.interval)
	defer t.Stop()
	p.tick(ctx)
	for {
		select {
		case <-ctx.Done():
			return
		case <-t.C:
			p.tick(ctx)
		}
	}
}

func (p *Poller) tick(ctx context.Context) {
	list, err := p.camps.List(ctx)
	if err != nil {
		p.log.Error("poller: list campaigns failed", "err", err)
		return
	}
	for _, c := range list {
		if c.Status != "active" {
			continue
		}
		snap, err := p.prov.FetchMetrics(ctx, c.ID, c.Platform)
		if err != nil {
			p.log.Warn("poller: fetch failed", "campaign", c.ID, "err", err)
			continue
		}
		m := &models.Metric{
			CampaignID:  c.ID,
			Impressions: snap.Impressions,
			Clicks:      snap.Clicks,
			SpendMicros: snap.SpendMicros,
			Conversions: snap.Conversions,
			CapturedAt:  snap.CapturedAt,
		}
		if err := p.metrics.Insert(ctx, m); err != nil {
			p.log.Warn("poller: insert failed", "campaign", c.ID, "err", err)
			continue
		}
		p.cache.Invalidate(ctx, "metrics:"+c.ID.String())
		p.hub.Broadcast("metric.update", map[string]any{
			"campaign_id":  c.ID,
			"impressions":  m.Impressions,
			"clicks":       m.Clicks,
			"spend_usd":    m.SpendUSD(),
			"conversions":  m.Conversions,
			"captured_at":  m.CapturedAt,
		})
	}
}
