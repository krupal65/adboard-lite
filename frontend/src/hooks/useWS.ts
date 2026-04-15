import { useEffect, useRef, useState } from 'react';
import { API_URL } from '../api/client';
import type { WSEvent } from '../types';

export function useWS(token: string | null) {
  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<WSEvent | null>(null);
  const ref = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) return;
    const wsURL = API_URL.replace(/^http/, 'ws') + `/ws?token=${token}`;
    const ws = new WebSocket(wsURL);
    ref.current = ws;
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);
    ws.onmessage = (m) => {
      try {
        setLastEvent(JSON.parse(m.data));
      } catch {
        /* ignore */
      }
    };
    return () => ws.close();
  }, [token]);

  return { connected, lastEvent };
}
