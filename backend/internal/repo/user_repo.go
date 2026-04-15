package repo

import (
	"context"

	"github.com/jmoiron/sqlx"

	"github.com/yourusername/adboard-lite/backend/internal/models"
)

type UserRepo struct{ db *sqlx.DB }

func NewUserRepo(db *sqlx.DB) *UserRepo { return &UserRepo{db: db} }

func (r *UserRepo) Create(ctx context.Context, u *models.User) (*models.User, error) {
	var out models.User
	err := r.db.QueryRowxContext(ctx,
		`INSERT INTO users (email, password, name, role)
		 VALUES ($1,$2,$3,$4)
		 RETURNING id, email, password, name, role, created_at`,
		u.Email, u.Password, u.Name, u.Role,
	).StructScan(&out)
	return &out, err
}

func (r *UserRepo) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	var u models.User
	err := r.db.GetContext(ctx, &u,
		`SELECT id, email, password, name, role, created_at FROM users WHERE email=$1`, email)
	return &u, err
}

func (r *UserRepo) GetByID(ctx context.Context, id string) (*models.User, error) {
	var u models.User
	err := r.db.GetContext(ctx, &u,
		`SELECT id, email, password, name, role, created_at FROM users WHERE id=$1`, id)
	return &u, err
}
