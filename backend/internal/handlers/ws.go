package handlers

import (
	"log/slog"
	"net/http"

	"github.com/gorilla/websocket"

	"github.com/yourusername/adboard-lite/backend/internal/auth"
	"github.com/yourusername/adboard-lite/backend/internal/ws"
)

type WS struct {
	hub *ws.Hub
	jwt *auth.JWT
	log *slog.Logger
	up  websocket.Upgrader
}

func NewWS(hub *ws.Hub, jwt *auth.JWT, log *slog.Logger) *WS {
	return &WS{
		hub: hub, jwt: jwt, log: log,
		up: websocket.Upgrader{
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
			CheckOrigin:     func(*http.Request) bool { return true },
		},
	}
}

func (h *WS) Connect(w http.ResponseWriter, r *http.Request) {
	tok := r.URL.Query().Get("token")
	if tok == "" {
		writeErr(w, http.StatusUnauthorized, "missing token")
		return
	}
	claims, err := h.jwt.Parse(tok)
	if err != nil {
		writeErr(w, http.StatusUnauthorized, "invalid token")
		return
	}
	conn, err := h.up.Upgrade(w, r, nil)
	if err != nil {
		h.log.Warn("ws upgrade failed", "err", err)
		return
	}
	c := ws.NewClient(conn, claims.UserID, h.hub)
	h.hub.Register(c)
	go c.WritePump()
	go c.ReadPump()
}
