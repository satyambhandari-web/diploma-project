import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  await connectDB();

  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: [env.clientUrl, 'http://localhost:5173'],
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    socket.on('join_department', (deptId: string) => {
      if (deptId) socket.join(`dept:${deptId}`);
    });
  });

  app.set('io', io);

  server.listen(env.port, () => {
    console.log(`[Server] GP Washim Ecosystem API running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
