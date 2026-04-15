package db

import (
	"context"
	"os"
	"path/filepath"
	"sort"
	"time"

	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq"

	"github.com/yourusername/adboard-lite/backend/internal/config"
	"github.com/yourusername/adboard-lite/backend/internal/models"
	"github.com/yourusername/adboard-lite/backend/internal/repo"
)

func Connect(url string) (*sqlx.DB, error) {
	d, err := sqlx.Open("postgres", url)
	if err != nil {
		return nil, err
	}
	d.SetMaxOpenConns(25)
	d.SetMaxIdleConns(5)
	d.SetConnMaxLifetime(5 * time.Minute)

	deadline := time.Now().Add(30 * time.Second)
	for {
		if err = d.Ping(); err == nil {
			return d, nil
		}
		if time.Now().After(deadline) {
			return nil, err
		}
		time.Sleep(time.Second)
	}
}

func Migrate(d *sqlx.DB, dir string) error {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return err
	}
	names := make([]string, 0, len(entries))
	for _, e := range entries {
		if !e.IsDir() && filepath.Ext(e.Name()) == ".sql" {
			names = append(names, e.Name())
		}
	}
	sort.Strings(names)
	for _, n := range names {
		b, err := os.ReadFile(filepath.Join(dir, n))
		if err != nil {
			return err
		}
		if _, err := d.Exec(string(b)); err != nil {
			return err
		}
	}
	return nil
}

func Seed(ctx context.Context, userRepo *repo.UserRepo, cfg *config.Config) error {
	if _, err := userRepo.GetByEmail(ctx, cfg.SeedAdminEmail); err == nil {
		return nil
	}
	hashed, err := models.HashPassword(cfg.SeedAdminPass)
	if err != nil {
		return err
	}
	_, err = userRepo.Create(ctx, &models.User{
		Email:    cfg.SeedAdminEmail,
		Password: hashed,
		Name:     "Admin",
		Role:     "admin",
	})
	return err
}

// SeedCampaigns inserts sample campaigns on first boot so the UI has data immediately.
func SeedCampaigns(ctx context.Context, campRepo *repo.CampaignRepo) error {
	existing, err := campRepo.List(ctx)
	if err != nil {
		return err
	}
	if len(existing) > 0 {
		return nil
	}
	samples := []struct {
		name     string
		platform string
		status   string
		budget   float64
	}{
		{"Gameday Men's Health Billings, MT001", "facebook", "active", 250},
		{"Advanced Medical Centers - Dothan", "facebook", "active", 180},
		{"Ancaster Chiro & Laser - PDG", "google", "active", 120},
		{"Be the New You - Atlanta", "facebook", "paused", 200},
		{"Be the Younger You - Knoxville", "google", "active", 150},
		{"Camarillo Spine", "facebook", "active", 300},
		{"David Allen - Riverside Spine & Physical", "google", "active", 175},
		{"Elite Chiro (formerly HS Rochester)", "facebook", "active", 220},
		{"Forge Performance Lab", "google", "active", 140},
		{"TRT Cancun Testimonial", "facebook", "active", 160},
	}
	for _, s := range samples {
		_, err := campRepo.Create(ctx, &models.Campaign{
			Name:        s.name,
			Platform:    s.platform,
			Status:      s.status,
			DailyBudget: s.budget,
		})
		if err != nil {
			return err
		}
	}
	return nil
}
