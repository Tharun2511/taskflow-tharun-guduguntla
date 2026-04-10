import pino from 'pino';
import { env } from './env';

export const logger = pino(
  env.isProduction || env.isTest
    ? { level: env.isTest ? 'silent' : 'info' }
    : {
        level: 'debug',
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard' },
        },
      }
);
