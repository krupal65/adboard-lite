package repo

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"

	"github.com/yourusername/adboard-lite/backend/internal/models"
)

type MetricRepo struct{ db *sqlx.DB }

func NewMetricRepo(db *sqlx.DB) *MetricRepo { return &MetricRepo{db: db} }

func (r *MetricRepo) Insert(ctx context.Context, m *models.Metric) error {
	_, err := r.db.ExecContext(ctx,
		`INSERT INTO metrics (campaign_id, impressions, clicks, spend_micros, conversions, captured_at)
		 VALUES ($1,$2,$3,$4,$5,$6)`,
		m.CampaignID, m.Impressions, m.Clicks, m.SpendMicros, m.Conversions, m.CapturedAt,
	)
	return err
}

// ListSince returns metrics for a campaign captured in the last `window` duration.
func (r *MetricRepo) ListSince(ctx context.Context, campaignID uuid.UUID, window time.Duration) ([]models.Metric, error) {
	out := []models.Metric{}
	err := r.db.SelectContext(ctx, &out,
		`SELECT id, campaign_id, impressions, clicks, spend_micros, conversions, captured_at
		 FROM metrics
		 WHERE campaign_id=$1 AND captured_at >= NOW() - $2::interval
		 ORDER BY captured_at ASC`,
		campaignID, window.String(),
	)
	return out, err
}

func (r *MetricRepo) Latest(ctx context.Context, campaignID uuid.UUID) (*models.Metric, error) {
	var m models.Metric
	err := r.db.GetContext(ctx, &m,
		`SELECT id, campaign_id, impressions, clicks, spend_micros, conversions, captured_at
		 FROM metrics WHERE campaign_id=$1 ORDER BY captured_at DESC LIMIT 1`,
		campaignID,
	)
	return &m, err
}
