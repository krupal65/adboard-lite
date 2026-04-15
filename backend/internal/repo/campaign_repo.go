package repo

import (
	"context"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"

	"github.com/yourusername/adboard-lite/backend/internal/models"
)

type CampaignRepo struct{ db *sqlx.DB }

func NewCampaignRepo(db *sqlx.DB) *CampaignRepo { return &CampaignRepo{db: db} }

func (r *CampaignRepo) List(ctx context.Context) ([]models.Campaign, error) {
	out := []models.Campaign{}
	err := r.db.SelectContext(ctx, &out,
		`SELECT id, name, platform, status, daily_budget, owner_id, created_at, updated_at
		 FROM campaigns ORDER BY created_at DESC`)
	return out, err
}

func (r *CampaignRepo) Get(ctx context.Context, id uuid.UUID) (*models.Campaign, error) {
	var c models.Campaign
	err := r.db.GetContext(ctx, &c,
		`SELECT id, name, platform, status, daily_budget, owner_id, created_at, updated_at
		 FROM campaigns WHERE id=$1`, id)
	return &c, err
}

func (r *CampaignRepo) Create(ctx context.Context, c *models.Campaign) (*models.Campaign, error) {
	var out models.Campaign
	err := r.db.QueryRowxContext(ctx,
		`INSERT INTO campaigns (name, platform, status, daily_budget, owner_id)
		 VALUES ($1,$2,$3,$4,$5)
		 RETURNING id, name, platform, status, daily_budget, owner_id, created_at, updated_at`,
		c.Name, c.Platform, c.Status, c.DailyBudget, c.OwnerID,
	).StructScan(&out)
	return &out, err
}

func (r *CampaignRepo) Update(ctx context.Context, c *models.Campaign) (*models.Campaign, error) {
	var out models.Campaign
	err := r.db.QueryRowxContext(ctx,
		`UPDATE campaigns
		 SET name=$1, platform=$2, status=$3, daily_budget=$4, updated_at=NOW()
		 WHERE id=$5
		 RETURNING id, name, platform, status, daily_budget, owner_id, created_at, updated_at`,
		c.Name, c.Platform, c.Status, c.DailyBudget, c.ID,
	).StructScan(&out)
	return &out, err
}

func (r *CampaignRepo) Delete(ctx context.Context, id uuid.UUID) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM campaigns WHERE id=$1`, id)
	return err
}
