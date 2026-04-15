package handlers

import (
	"log/slog"
	"net/http"
	"strings"

	"github.com/yourusername/adboard-lite/backend/internal/auth"
	"github.com/yourusername/adboard-lite/backend/internal/models"
	"github.com/yourusername/adboard-lite/backend/internal/repo"
)

type Auth struct {
	users *repo.UserRepo
	jwt   *auth.JWT
	log   *slog.Logger
}

func NewAuth(u *repo.UserRepo, j *auth.JWT, log *slog.Logger) *Auth {
	return &Auth{users: u, jwt: j, log: log}
}

type registerReq struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Name     string `json:"name"`
}

func (h *Auth) Register(w http.ResponseWriter, r *http.Request) {
	var in registerReq
	if err := decode(r, &in); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid json")
		return
	}
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))
	if in.Email == "" || len(in.Password) < 6 || in.Name == "" {
		writeErr(w, http.StatusBadRequest, "email, name and password (>=6) required")
		return
	}
	hashed, err := models.HashPassword(in.Password)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "hash failed")
		return
	}
	u, err := h.users.Create(r.Context(), &models.User{
		Email: in.Email, Password: hashed, Name: in.Name, Role: "user",
	})
	if err != nil {
		writeErr(w, http.StatusConflict, "email already exists")
		return
	}
	tok, _ := h.jwt.Issue(u.ID.String(), u.Email, u.Role)
	writeJSON(w, http.StatusCreated, map[string]any{"token": tok, "user": u})
}

type loginReq struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (h *Auth) Login(w http.ResponseWriter, r *http.Request) {
	var in loginReq
	if err := decode(r, &in); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid json")
		return
	}
	u, err := h.users.GetByEmail(r.Context(), strings.ToLower(strings.TrimSpace(in.Email)))
	if err != nil || !u.CheckPassword(in.Password) {
		writeErr(w, http.StatusUnauthorized, "invalid credentials")
		return
	}
	tok, _ := h.jwt.Issue(u.ID.String(), u.Email, u.Role)
	writeJSON(w, http.StatusOK, map[string]any{"token": tok, "user": u})
}

func (h *Auth) Me(w http.ResponseWriter, r *http.Request) {
	c := auth.FromContext(r.Context())
	if c == nil {
		writeErr(w, http.StatusUnauthorized, "no claims")
		return
	}
	u, err := h.users.GetByID(r.Context(), c.UserID)
	if err != nil {
		writeErr(w, http.StatusNotFound, "user not found")
		return
	}
	writeJSON(w, http.StatusOK, u)
}
