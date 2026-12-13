import { io } from 'socket.io-client';

// Remove /api suffix for socket connection
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL.replace(/\/api\/?$/, '');

const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  auth: {
    get token() {
      return localStorage.getItem('clipo_token') || '';
    }
  }
});

export default socket;
