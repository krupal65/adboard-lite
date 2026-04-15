package models

import (
	"time"

	"github.com/google/uuid"
)

type Campaign struct {
	ID          uuid.UUID  `db:"id" json:"id"`
	Name        string     `db:"name" json:"name"`
	Platform    string     `db:"platform" json:"platform"`
	Status      string     `db:"status" json:"status"`
	DailyBudget float64    `db:"daily_budget" json:"daily_budget"`
	OwnerID     *uuid.UUID `db:"owner_id" json:"owner_id,omitempty"`
	CreatedAt   time.Time  `db:"created_at" json:"created_at"`
	UpdatedAt   time.Time  `db:"updated_at" json:"updated_at"`
}

type Metric struct {
	ID          int64     `db:"id" json:"id"`
	CampaignID  uuid.UUID `db:"campaign_id" json:"campaign_id"`
	Impressions int64     `db:"impressions" json:"impressions"`
	Clicks      int64     `db:"clicks" json:"clicks"`
	SpendMicros int64     `db:"spend_micros" json:"spend_micros"`
	Conversions int64     `db:"conversions" json:"conversions"`
	CapturedAt  time.Time `db:"captured_at" json:"captured_at"`
}

// SpendUSD converts micros (int64) to dollars safely.
func (m Metric) SpendUSD() float64 {
	return float64(m.SpendMicros) / 1_000_000.0
}
