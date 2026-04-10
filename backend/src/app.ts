import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import { AppDataSource } from './config/database';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/authRoutes';
import projectRoutes from './routes/projectRoutes';
import taskRoutes from './routes/taskRoutes';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);
app.use('/tasks', taskRoutes);

app.use(errorHandler);

if (require.main === module) {
  AppDataSource.initialize()
    .then(() => {
      logger.info('Database connected');
      const server = app.listen(env.PORT, () => {
        logger.info(`Server started on port ${env.PORT}`);
      });

      const shutdown = (signal: string) => {

        logger.info(`Received ${signal}, shutting down gracefully`);
        server.close(async () => {
          await AppDataSource.destroy();
          logger.info('Database connection closed');
          process.exit(0);
        });
      };

      process.on('SIGTERM', () => shutdown('SIGTERM'));
      process.on('SIGINT', () => shutdown('SIGINT'));
    })
    .catch((err: unknown) => {
      logger.error({ err }, 'Failed to connect to database');
      process.exit(1);
    });
}
