// src/app/middlewares/request-logger.ts
import pinoHttp from 'pino-http';
import { logger } from '../utils/logger';
import { randomUUID } from 'node:crypto';

export const requestLogger = pinoHttp({
  logger,
  genReqId: (req) => req.headers['x-request-id']?.toString() ?? randomUUID(),
  autoLogging: true,
  customLogLevel: (res, err) => {
    if (err) return 'error';
    if (res.statusCode && res.statusCode >= 500) return 'error';
    if (res.statusCode && res.statusCode >= 400) return 'warn';
    return 'info';
  },
});
