import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    const host = typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname : 'localhost';
    const socketUrl = process.env.NEXT_PUBLIC_API_URL === '/api/v1'
      ? undefined
      : process.env.NEXT_PUBLIC_SOCKET_URL || `http://${host}:4000`;
    const token = typeof window !== 'undefined' ? localStorage.getItem('together_token') : null;

    socket = io(socketUrl, {
      autoConnect: false,
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
  }
  return socket;
};

export const connectSocket = (token?: string): Socket => {
  const s = getSocket();
  const effectiveToken = token || (typeof window !== 'undefined' ? localStorage.getItem('together_token') : null);

  if (effectiveToken) {
    s.auth = { token: effectiveToken };
  }

  if (!s.connected) {
    s.connect();
  }
  return s;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
