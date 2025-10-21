import http from 'http';
import path from 'path';
import fs from 'fs';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { Server as SocketIOServer } from 'socket.io';
import { connectToDatabase } from './config/db';
import { env } from './config/env';
import { logger } from './utils/logger';

// Routes (to be implemented progressively)
import authRoutes from './routes/auth.routes';
import studentRoutes from './routes/student.routes';
import companyRoutes from './routes/company.routes';
import jobRoutes from './routes/job.routes';
import adminRoutes from './routes/admin.routes';

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'server', 'uploads', 'resumes');
fs.mkdirSync(uploadsDir, { recursive: true });

app.set('trust proxy', true);

app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
app.use(limiter);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/admin', adminRoutes);

// Not Found handler
app.use((_req, _res, next) => {
  const err: any = new Error('Not Found');
  err.status = 404;
  next(err);
});

// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (status >= 500) logger.error(message, { err });
  res.status(status).json({ error: message });
});

async function start() {
  try {
    await connectToDatabase();
    logger.info('Connected to MongoDB');
  } catch (e) {
    logger.error('Failed to connect to MongoDB', { error: e });
    process.exit(1);
  }

  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: env.clientOrigin,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected ${socket.id}`);
    socket.on('disconnect', () => logger.info(`Socket disconnected ${socket.id}`));
  });

  const port = env.port;
  server.listen(port, () => {
    logger.info(`Server listening on port ${port}`);
  });
}

start();

export default app;
