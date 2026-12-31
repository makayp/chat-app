import http from 'http';
import { createHmac, timingSafeEqual } from 'node:crypto';
import express from 'express';
import cors from 'cors';
import initSocket from './sockets';
import uploadRoute from './routes/uploadRoutes';
import PersistentSessionStore from './store/SessionStore';
import { Server } from 'socket.io';
import { corsOptions } from './config/corsConfig';
import { limiter } from './config/rateLimiter';
import { config } from './config/dotenvConfig';
import { errorHandler } from './middlewares/errorHandler';
import { RoomStore } from './store/RoomStore';

export const sessionStore = new PersistentSessionStore();
export const roomStore = new RoomStore();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    ...corsOptions,
  },
});

// Middleware
app.use(cors(corsOptions));
app.use(limiter);
app.use(express.json());

// API Routes
app.use('/api', uploadRoute);

// WebSockets

// The protected Vercel preview issues a short-lived, app-specific admission ticket.
io.use((socket, next) => {
  const ticket = String(socket.handshake.auth.ticket || '');
  const parts = /^(\d{13})\.([a-f0-9]{64})$/.exec(ticket);
  const key = process.env.CHAT_TICKET_KEY;
  if (!parts || !key || Number(parts[1]) < Date.now()) return next(new Error('Preview access required'));
  const expected = createHmac('sha256', key).update('chat:' + parts[1]).digest();
  if (!timingSafeEqual(expected, Buffer.from(parts[2], 'hex'))) return next(new Error('Preview access required'));
  next();
});
initSocket(io);

// Error handling
app.use(errorHandler);

// Start server
server.listen(config.PORT, () =>
  console.log(`Server running on port ${config.PORT}`)
);
