package provider

import (
	"context"
	"math/rand"
	"time"

	"github.com/google/uuid"
)

// Provider abstracts an ad-platform metrics source.
// Swap MockProvider for a real Google/Facebook Ads implementation
// without touching callers (handlers, poller, cache).
type Provider interface {
	FetchMetrics(ctx context.Context, campaignID uuid.UUID, platform string) (Snapshot, error)
}

type Snapshot struct {
	Impressions int64
	Clicks      int64
	SpendMicros int64
	Conversions int64
	CapturedAt  time.Time
}

type Mock struct{ rnd *rand.Rand }

func NewMock() *Mock {
	return &Mock{rnd: rand.New(rand.NewSource(time.Now().UnixNano()))}
}

func (m *Mock) FetchMetrics(_ context.Context, _ uuid.UUID, platform string) (Snapshot, error) {
	base := int64(1000)
	if platform == "facebook" {
		base = 1500
	}
	imp := base + m.rnd.Int63n(base)
	clicks := imp / int64(20+m.rnd.Intn(15))
	conv := clicks / int64(8+m.rnd.Intn(7))
	// spend micros: $1–$50 range
	spendUSD := 1 + m.rnd.Float64()*49
	spend := int64(spendUSD * 1_000_000)
	return Snapshot{
		Impressions: imp,
		Clicks:      clicks,
		SpendMicros: spend,
		Conversions: conv,
		CapturedAt:  time.Now(),
	}, nil
}
