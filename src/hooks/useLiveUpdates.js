import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api/axios';
import usePolling from './usePolling';

// Unread notification count.
// - Always polls the REST API every 5s (works on Vercel).
// - Also opens a Socket.IO (polling transport) connection when VITE_SOCKET_URL is set.
export default function useLiveUpdates(enabled) {
  const [unread, setUnread] = useState(0);

  const refresh = () => {
    if (!enabled) return;
    api.get('/notifications').then((r) => setUnread(r.data.unreadCount)).catch(() => {});
  };

  usePolling(refresh, 5000, [enabled]);

  useEffect(() => {
    const url = import.meta.env.VITE_SOCKET_URL;
    if (!enabled || !url) return;
    const socket = io(url, { transports: ['polling'], auth: { token: localStorage.getItem('token') } });
    socket.on('notification', () => setUnread((u) => u + 1));
    return () => socket.disconnect();
  }, [enabled]);

  return [unread, refresh];
}
